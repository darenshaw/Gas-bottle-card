# Senso4s Gas Bottle Card

A simple Home Assistant dashboard card for [Senso4s](https://github.com/ksanislo/senso4s_ble) gas bottle scales.

It shows a gas bottle that fills and changes colour with the level, the percentage, kg left, the estimated empty date and the sensor battery. Tap it to open the level history.

## Install

**HACS:** add this repository as a custom repository (type *Dashboard*), install **Senso4s Gas Bottle Card**, then reload the browser.

**Manual:** copy `senso4s-gas-card.js` to `/config/www/`, then add `/local/senso4s-gas-card.js` as a JavaScript module under Settings → Dashboards → Resources.

## Use

Add a card and search for **Senso4s Gas Bottle**, or in YAML:

```yaml
type: custom:senso4s-gas-card
entity: sensor.senso4s_gas_sensor_99b6_gas_level
```

| Option | Default | What it does |
|---|---|---|
| `entity` | required | The Senso4s **Gas Level** sensor |
| `name` | device name | Text shown above the percentage |
| `warning` / `critical` | `30` / `10` | Bottle turns amber / red below these % |
| `show_remaining`, `show_empty`, `show_battery` | `true` | Show or hide each line |
| `show_markers` | `true` | Amber and red marks on the bottle at the warning and critical levels |
| `empty_format` | `days` | `days` ("Empty in 12 days") or `date` ("Empty ~ 9 Jan") |
| `name_font_size`, `level_font_size`, `status_font_size`, `remaining_font_size`, `empty_font_size`, `battery_font_size` | 16, 35, 15, 15, 15, 13 | Font size in px for each line |
| `border_width`, `border_color` | theme | Normal card border |
| `alert_border`, `alert_border_width` | `true`, `3` | Turn the border amber/red on low gas or a sensor fault |
| `tap_action` | `more-info` | `more-info` or `none` |
| `tap_entity` | gas level | Entity whose history opens when tapped |

Everything can also be set in the visual card editor.

The card finds the other Senso4s sensors (kg left, battery, estimated empty, low gas, error) from the gas level sensor's name. If you've renamed those entities, pick them in the editor or set `remaining_entity`, `battery_entity`, `empty_entity`, `low_entity`, `error_entity` or `calibration_entity` yourself.

Colours come from your theme (`--success-color`, `--warning-color`, `--error-color`).
