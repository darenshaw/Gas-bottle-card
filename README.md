# Gas Bottle Card

A simple Home Assistant dashboard card that draws a gas bottle for any sensor that reports a level in %.

The bottle fills and changes colour with the level. It can also show the amount left (kg, litres or any unit), the estimated empty date and the sensor battery. Tap it to open the level history.

![Gas Bottle Card showing normal, amber, low gas, sensor error, calibration and no-reading states](images/alerts.png)

With a [Senso4s](https://github.com/ksanislo/senso4s_ble) gas scale, the card finds those extra sensors by itself.

## Install

**HACS:** add this repository as a custom repository (type *Dashboard*), install **Gas Bottle Card**, then reload the browser.

**Manual:** copy `gas-bottle-card.js` to `/config/www/`, then add `/local/gas-bottle-card.js` as a JavaScript module under Settings → Dashboards → Resources.

## Use

Add a card and search for **Gas Bottle**, or in YAML:

```yaml
type: custom:gas-bottle-card
entity: sensor.senso4s_gas_sensor_99b6_gas_level
```

| Option | Default | What it does |
|---|---|---|
| `entity` | required | Any level sensor in % (for Senso4s, the **Gas Level** sensor) |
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

## Alerts

| State | Bottle | Border | Text |
|---|---|---|---|
| Above `warning` | green | normal | |
| Below `warning` | amber | amber | |
| Below `critical` or low gas sensor on | red | red | Low gas |
| Error or needs calibration sensor on | level colour | red | Check sensor |
| Sensor unavailable | empty | normal | No reading |

For a Senso4s gas level sensor, the card finds the other sensors (kg left, battery, estimated empty, low gas, error) from its name. For any other sensor, or if you've renamed them, pick them in the editor or set `remaining_entity`, `battery_entity`, `empty_entity`, `low_entity`, `error_entity` or `calibration_entity` yourself. The amount left uses that sensor's own unit.

Cards set up as `custom:senso4s-gas-card` (the old name) still work.

Colours come from your theme (`--success-color`, `--warning-color`, `--error-color`).
