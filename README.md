# Gas Bottle Card

A simple Home Assistant dashboard card that draws a gas bottle for any sensor that reports a level in %, or a depth in mm or inches.

The bottle fills and changes colour with the level. It can also show the amount left (kg, litres or any unit), the estimated empty date and the sensor battery. Tap it to open the level history.

![Gas Bottle Card showing normal, amber, low gas, sensor error, calibration and no-reading states](images/alerts.png)

The card only reads entities that are already in Home Assistant, so your gas sensor needs its own integration first. Pick the level sensor, and the card fills in the amount left and the sensor battery by itself if they are on the same device.

![Gas Bottle Card with a Senso4s, two Truma LevelControls, a Mopeka, and a Mopeka waiting for its full depth](images/sensors.png)

| Sensor | Filled in by itself | You enter |
|---|---|---|
| Senso4s | Amount left, battery, estimated empty, low gas, error | Nothing |
| Truma LevelControl | Amount left, battery | Nothing |
| Mopeka, level in mm | Battery | Full depth, and gas size for the amount left |
| Mopeka, level in % | Battery | Gas size for the amount left |
| Any other % sensor | Amount left and battery, if on the same device | Pick the rest yourself |

Tested with a real Senso4s. The others have been tested with sample readings only, so reports are welcome.

## Install

**Marketplace (HACS):** add this repository as a custom repository (type *Dashboard*), install **Gas Bottle Card**, then reload the browser.

**Manual:** copy `gas-bottle-card.js` to `/config/www/`, then add `/local/gas-bottle-card.js` as a JavaScript module under Settings → Dashboards → Resources.

## Use

Add a card and search for **Gas Bottle**, or in YAML:

```yaml
type: custom:gas-bottle-card
entity: sensor.senso4s_gas_sensor_99b6_gas_level
```

| Option | Default | What it does |
|---|---|---|
| `entity` | required | Any level sensor in %, or a depth sensor in mm, cm, m, in or ft (for Senso4s, the **Gas Level** sensor) |
| `full_depth` | none | Depth sensors only: the depth with a full bottle, in the same unit as the sensor |
| `empty_depth` | `0` | Depth sensors only: the depth when the gas runs out |
| `gas_size` | none | Gas in a full bottle, in kg. Works out the amount left when no sensor gives it |
| `name` | device name | Text shown above the percentage |
| `warning` / `critical` | `30` / `10` | Bottle turns amber / red below these % |
| `show_remaining`, `show_empty`, `show_battery` | `true` | Show or hide each line (a line only shows if its sensor exists) |
| `show_markers` | `true` | Amber and red marks on the bottle at the warning and critical levels |
| `empty_format` | `days` | `days` ("Empty in 12 days") or `date` ("Empty ~ 9 Jan") |
| `name_font_size`, `level_font_size`, `status_font_size`, `remaining_font_size`, `empty_font_size`, `battery_font_size` | 16, 35, 15, 15, 15, 13 | Font size in px for each line |
| `border_width`, `border_color` | theme | Normal card border |
| `alert_border`, `alert_border_width` | `true`, `3` | Turn the border amber/red on low gas or a sensor fault |
| `tap_action` | `more-info` | `more-info` or `none` |
| `tap_entity` | gas level | Entity whose history opens when tapped |

Everything can also be set in the visual card editor.

![What to show options: each line and the side marks can be turned off](images/options.png)

## Depth sensors, such as a Mopeka

Gas bottles are only filled to about 80%, so the depth of a full bottle counts as 100%. Read the depth with a full bottle, in the Mopeka app or Home Assistant, and enter it as `full_depth`:

```yaml
type: custom:gas-bottle-card
entity: sensor.pro_plus_eeff_tank_level
full_depth: 336
gas_size: 6
```

No full bottle to measure? These are the full depths [ESPHome](https://github.com/esphome/esphome/blob/dev/esphome/components/mopeka_pro_check/sensor.py) uses for European bottles. Your own reading is better, as bottles of the same weight can be different shapes.

| Bottle | Full depth |
|---|---|
| 6 kg | 336 mm (13.2 in) |
| 11 kg | 366 mm (14.4 in) |
| 14 kg | 467 mm (18.4 in) |

If you run bottles right down, set `empty_depth` too (ESPHome uses 38 mm / 1.5 in). Without it, the card can show some gas left when there is very little.

This is for upright bottles. It isn't accurate for tanks that lie on their side.

## Alerts

| State | Bottle | Border | Text |
|---|---|---|---|
| Above `warning` | green | normal | |
| Below `warning` | amber | amber | |
| Below `critical` or low gas sensor on | red | red | Low gas |
| Error or needs calibration sensor on | level colour | red | Check sensor |
| Sensor unavailable | empty | normal | No reading |
| Depth sensor without a full depth | empty | normal | Set the full depth |
| Full depth not above the empty depth | empty | normal | Check the full depth |
| Level sensor in another unit, such as bar | empty | normal | Pick a % or depth sensor |

For a Senso4s gas level sensor, the card finds the other sensors (kg left, battery, estimated empty, low gas, error) from its name. For any other sensor, it looks on the same device for one weight and one battery. If it finds two of either, it leaves that line out so it can't show the wrong one. Pick anything that's missing in the editor, or set `remaining_entity`, `battery_entity`, `empty_entity`, `low_entity`, `error_entity` or `calibration_entity` yourself. The amount left uses that sensor's own unit.

Cards set up as `custom:senso4s-gas-card` (the old name) still work.

Colours come from your theme (`--success-color`, `--warning-color`, `--error-color`).
