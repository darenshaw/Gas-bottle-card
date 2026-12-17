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
| `warning` | `30` | Bottle turns amber below this % |
| `critical` | `10` | Bottle turns red below this % |
| `show_details` | `true` | Show kg left, estimated empty and sensor battery |

The card finds the other Senso4s sensors (kg left, battery, estimated empty, low gas, error) from the gas level sensor's name. If you've renamed those entities, set `remaining_entity`, `battery_entity`, `empty_entity`, `low_entity`, `error_entity` or `calibration_entity` yourself.

Colours come from your theme (`--success-color`, `--warning-color`, `--error-color`).
