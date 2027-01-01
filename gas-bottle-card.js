const VERSION = "1.1.0b1";

const RELATED = {
  remaining: ["sensor", "_gas_remaining"],
  battery: ["sensor", "_battery"],
  empty: ["sensor", "_estimated_empty"],
  low: ["binary_sensor", "_low_gas"],
  error: ["binary_sensor", "_error"],
  calibration: ["binary_sensor", "_needs_calibration"],
};

// Depth sensors (such as a Mopeka) report one of these instead of a %.
const DEPTH_UNITS = ["mm", "cm", "m", "in", "ft"];
const WEIGHT_UNITS = ["kg", "g", "lb", "oz"];

const DEFAULTS = {
  warning: 30,
  critical: 10,
  empty_depth: 0,
  show_remaining: true,
  show_empty: true,
  show_battery: true,
  show_markers: true,
  empty_format: "days",
  name_font_size: 16,
  level_font_size: 35,
  remaining_font_size: 15,
  empty_font_size: 15,
  battery_font_size: 13,
  status_font_size: 15,
  border_width: 0,
  alert_border: true,
  alert_border_width: 3,
  tap_action: "more-info",
};

// The editor shows a toggle as off when the option is unset, so hand it the card's defaults.
const withDefaults = (schema) =>
  schema.map((item) =>
    item.schema
      ? { ...item, schema: withDefaults(item.schema) }
      : item.name in DEFAULTS
        ? { ...item, default: DEFAULTS[item.name] }
        : item
  );

const px = (name) => ({
  name,
  selector: { number: { min: 8, max: 72, step: 1, mode: "box", unit_of_measurement: "px" } },
});

const entityField = (name, domain) => ({ name, selector: { entity: { domain } } });

const HELP = {
  full_depth: "Only for sensors that show a depth, such as a Mopeka. Read it with a full bottle, in the same unit as the sensor. No full bottle? Typical depths: 6 kg 336 mm, 11 kg 366 mm, 14 kg 467 mm.",
  empty_depth: "Leave at 0, unless the bottle runs out while some depth still shows (often about 38 mm).",
  gas_size: "Works out the amount left when no sensor gives it.",
};

const LABELS = {
  entity: "Level sensor (% or depth)",
  full_depth: "Depth when full",
  empty_depth: "Depth when empty",
  gas_size: "Gas in a full bottle",
  name: "Name (optional)",
  warning: "Amber below",
  critical: "Red below",
  show_remaining: "Show amount left",
  show_empty: "Show estimated empty",
  show_battery: "Show sensor battery",
  show_markers: "Show amber/red marks on the bottle",
  empty_format: "Estimated empty as",
  remaining_entity: "Amount left sensor (kg, L...)",
  battery_entity: "Battery sensor",
  empty_entity: "Estimated empty sensor",
  low_entity: "Low gas sensor",
  error_entity: "Error sensor",
  calibration_entity: "Needs calibration sensor",
  border_width: "Border width (0 = theme)",
  border_color: "Border colour (blank = theme)",
  alert_border: "Colour the border on alerts",
  alert_border_width: "Alert border width",
  tap_action: "When tapped",
  tap_entity: "Entity to open (blank = gas level)",
  name_font_size: "Name",
  level_font_size: "Percentage",
  status_font_size: "Alert text",
  remaining_font_size: "Amount left",
  empty_font_size: "Estimated empty",
  battery_font_size: "Sensor battery",
};

class GasBottleCard extends HTMLElement {
  static getStubConfig(hass) {
    const ids = Object.keys(hass.states).filter((e) => e.startsWith("sensor."));
    const entity =
      ids.find((e) => /_gas(_bottle)?_level$/.test(e)) ||
      ids.find((e) => hass.states[e].attributes.unit_of_measurement === "%");
    return { entity: entity || "" };
  }

  static getConfigForm() {
    return {
      schema: withDefaults([
        { name: "entity", required: true, selector: { entity: { domain: "sensor" } } },
        { name: "name", selector: { text: {} } },
        {
          type: "grid",
          name: "",
          schema: [
            { name: "warning", selector: { number: { min: 0, max: 100, mode: "box", unit_of_measurement: "%" } } },
            { name: "critical", selector: { number: { min: 0, max: 100, mode: "box", unit_of_measurement: "%" } } },
          ],
        },
        {
          type: "expandable",
          flatten: true,
          name: "",
          title: "Depth sensors and bottle size",
          icon: "mdi:ruler",
          schema: [
            {
              type: "grid",
              name: "",
              schema: [
                { name: "full_depth", selector: { number: { min: 0, step: "any", mode: "box" } } },
                { name: "empty_depth", selector: { number: { min: 0, step: "any", mode: "box" } } },
              ],
            },
            { name: "gas_size", selector: { number: { min: 0, step: "any", mode: "box", unit_of_measurement: "kg" } } },
          ],
        },
        {
          type: "expandable",
          flatten: true,
          name: "",
          title: "What to show",
          icon: "mdi:eye",
          schema: [
            { name: "show_remaining", selector: { boolean: {} } },
            { name: "show_empty", selector: { boolean: {} } },
            {
              name: "empty_format",
              selector: {
                select: {
                  mode: "dropdown",
                  options: [
                    { value: "days", label: "Days left (e.g. Empty in 12 days)" },
                    { value: "date", label: "Date (e.g. Empty ~ 9 Jan)" },
                  ],
                },
              },
            },
            { name: "show_battery", selector: { boolean: {} } },
            { name: "show_markers", selector: { boolean: {} } },
          ],
        },
        {
          type: "expandable",
          flatten: true,
          name: "",
          title: "Other sensors (gas left and battery fill in by themselves)",
          icon: "mdi:link-variant",
          schema: [
            entityField("remaining_entity", "sensor"),
            entityField("empty_entity", "sensor"),
            entityField("battery_entity", "sensor"),
            entityField("low_entity", "binary_sensor"),
            entityField("error_entity", "binary_sensor"),
            entityField("calibration_entity", "binary_sensor"),
          ],
        },
        {
          type: "expandable",
          flatten: true,
          name: "",
          title: "Font sizes",
          icon: "mdi:format-size",
          schema: [
            {
              type: "grid",
              name: "",
              schema: [
                px("name_font_size"),
                px("level_font_size"),
                px("status_font_size"),
                px("remaining_font_size"),
                px("empty_font_size"),
                px("battery_font_size"),
              ],
            },
          ],
        },
        {
          type: "expandable",
          flatten: true,
          name: "",
          title: "Border",
          icon: "mdi:border-outside",
          schema: [
            {
              type: "grid",
              name: "",
              schema: [
                { name: "border_width", selector: { number: { min: 0, max: 12, mode: "box", unit_of_measurement: "px" } } },
                { name: "border_color", selector: { text: {} } },
              ],
            },
            { name: "alert_border", selector: { boolean: {} } },
            { name: "alert_border_width", selector: { number: { min: 1, max: 12, mode: "box", unit_of_measurement: "px" } } },
          ],
        },
        {
          type: "expandable",
          flatten: true,
          name: "",
          title: "Tap",
          icon: "mdi:gesture-tap",
          schema: [
            {
              name: "tap_action",
              selector: {
                select: {
                  mode: "dropdown",
                  options: [
                    { value: "more-info", label: "Show history" },
                    { value: "none", label: "Nothing" },
                  ],
                },
              },
            },
            { name: "tap_entity", selector: { entity: {} } },
          ],
        },
      ]),
      computeLabel: (s) => LABELS[s.name],
      computeHelper: (s) => HELP[s.name],
    };
  }

  setConfig(config) {
    if (!config.entity) throw new Error("Pick a level sensor");
    this._config = { ...DEFAULTS, ...config };
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._last = undefined;
    this._found = undefined;
    if (this._hass) this.hass = this._hass;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const key = this._watched()
      .map((e) => `${e}=${hass.states[e]?.state} ${hass.states[e]?.attributes.unit_of_measurement}`)
      .join("|");
    if (key === this._last) return;
    this._last = key;
    this._render();
  }

  getCardSize() {
    return 3;
  }

  getGridOptions() {
    return { columns: 6, rows: 3, min_columns: 4, min_rows: 2 };
  }

  _related(kind) {
    const override = this._config[`${kind}_entity`];
    if (override) return override;
    if (/^sensor\..+_gas_level$/.test(this._config.entity)) {
      const base = this._config.entity.replace(/^sensor\./, "").replace(/_gas_level$/, "");
      const [domain, suffix] = RELATED[kind];
      const id = `${domain}.${base}${suffix}`;
      if (this._hass.states[id]) return id;
    }
    return this._sameDevice()[kind] || null;
  }

  // Gas left and battery, found by type among the level sensor's own device.
  // Only filled in when there is exactly one match: a wrong guess is worse than a blank.
  _sameDevice() {
    const { entities, states } = this._hass;
    if (!entities) return {};
    if (this._found?.entities === entities && this._found.complete) return this._found;
    const found = { entities, complete: true };
    const device = entities[this._config.entity]?.device_id;
    if (device) {
      const ids = Object.keys(entities).filter(
        (id) => id.startsWith("sensor.") && id !== this._config.entity && entities[id].device_id === device && !entities[id].hidden
      );
      found.complete = ids.every((id) => states[id]);
      const only = (test) => {
        const hits = ids.filter((id) => states[id] && test(states[id].attributes, entities[id]));
        return hits.length === 1 ? hits[0] : null;
      };
      found.battery = only((a) => a.device_class === "battery" && a.unit_of_measurement === "%");
      found.remaining = only((a, e) => WEIGHT_UNITS.includes(a.unit_of_measurement) && !e.entity_category);
    }
    this._found = found;
    return found;
  }

  // The level as a %, or the reason there isn't one.
  _level() {
    const c = this._config;
    const value = this._num(c.entity);
    if (value === null) return { level: null, hint: "No reading" };
    const unit = this._hass.states[c.entity].attributes.unit_of_measurement;
    if (!unit || unit === "%") return { level: value };
    if (!DEPTH_UNITS.includes(unit)) return { level: null, hint: "Pick a % or depth sensor" };
    const full = Number(c.full_depth) || 0;
    const empty = Number(c.empty_depth) || 0;
    if (!full) return { level: null, hint: "Set the full depth" };
    if (full <= empty) return { level: null, hint: "Check the full depth" };
    return { level: Math.max(0, Math.min(100, ((value - empty) / (full - empty)) * 100)) };
  }

  _watched() {
    return [this._config.entity, ...Object.keys(RELATED).map((k) => this._related(k)).filter(Boolean)];
  }

  _num(entityId) {
    const s = entityId && this._hass.states[entityId];
    const n = s ? parseFloat(s.state) : NaN;
    return Number.isFinite(n) ? n : null;
  }

  _on(entityId) {
    return !!entityId && this._hass.states[entityId]?.state === "on";
  }

  _name() {
    if (this._config.name) return this._config.name;
    const hass = this._hass;
    const reg = hass.entities?.[this._config.entity];
    const dev = reg?.device_id && hass.devices?.[reg.device_id];
    if (dev) return dev.name_by_user || dev.name;
    return hass.states[this._config.entity]?.attributes.friendly_name || "Gas bottle";
  }

  _emptyText() {
    const id = this._related("empty");
    const s = id && this._hass.states[id];
    if (!s || ["unknown", "unavailable", ""].includes(s.state)) return null;
    const d = new Date(s.state);
    if (isNaN(d)) return null;
    if (this._config.empty_format === "date") {
      const date = d.toLocaleDateString(this._hass.locale?.language, { day: "numeric", month: "short" });
      return `Empty ~ <span class="v">${date}</span>`;
    }
    const days = Math.round((d - Date.now()) / 86400000);
    if (days <= 0) return `Empty <span class="v">any time now</span>`;
    return `Empty in <span class="v">${days} day${days === 1 ? "" : "s"}</span>`;
  }

  _render() {
    const c = this._config;
    const { level, hint } = this._level();
    const pct = level === null ? 0 : Math.max(0, Math.min(100, level));
    let kg = this._num(this._related("remaining"));
    let unit = kg === null ? "" : this._hass.states[this._related("remaining")].attributes.unit_of_measurement || "";
    if (kg === null && level !== null && Number(c.gas_size) > 0) {
      kg = (Number(c.gas_size) * pct) / 100;
      unit = "kg";
    }
    const battery = this._num(this._related("battery"));
    const empty = this._emptyText();
    const fault = this._on(this._related("error")) || this._on(this._related("calibration"));
    const low = this._on(this._related("low")) || (level !== null && level < c.critical);
    const warn = level !== null && level < c.warning;

    const colour =
      level === null ? "var(--disabled-text-color, #9e9e9e)"
      : level < c.critical ? "var(--error-color, #db4437)"
      : level < c.warning ? "var(--warning-color, #ffa600)"
      : "var(--success-color, #43a047)";
    const alertColour = fault || low ? "var(--error-color, #db4437)" : warn ? "var(--warning-color, #ffa600)" : null;

    let border = "";
    if (c.alert_border && alertColour) {
      border = `border: ${c.alert_border_width}px solid ${alertColour};`;
    } else if (c.border_width > 0 || c.border_color) {
      const width = c.border_width > 0 ? c.border_width : 1;
      border = `border: ${width}px solid ${c.border_color || "var(--ha-card-border-color, var(--divider-color, #e0e0e0))"};`;
    }

    const top = 26, height = 114, left = 6.5, width = 63;
    const body = "M6.5 50 C6.5 30 14 26 38 26 C62 26 69.5 30 69.5 50 V116 C69.5 136 62 140 38 140 C14 140 6.5 136 6.5 116 Z";
    const fill = (height * pct) / 100;
    const markY = (p) => top + height - (height * p) / 100;
    const markers = c.show_markers
      ? [[c.warning, "var(--warning-color, #ffa600)"], [c.critical, "var(--error-color, #db4437)"]]
          .filter(([p]) => p > 0 && p < 100)
          .map(([p, col]) => `<line x1="${left}" x2="${left + 9}" y1="${markY(p)}" y2="${markY(p)}" stroke="${col}" stroke-width="3"/>`)
          .join("")
      : "";

    const status = level === null ? hint : fault ? "Check sensor" : low ? "Low gas" : "";
    const lines = [
      c.show_remaining && kg !== null ? `<div class="kg"><span class="v">${kg.toFixed(1)}</span> ${unit} left</div>` : "",
      c.show_empty && empty ? `<div class="empty">${empty}</div>` : "",
      c.show_battery && battery !== null ? `<div class="battery">Sensor battery ${Math.round(battery)}%</div>` : "",
    ].join("");

    const tappable = c.tap_action !== "none";
    this.shadowRoot.innerHTML = `
      <style>
        ha-card { padding: 16px; display: flex; gap: 16px; align-items: center; height: 100%; box-sizing: border-box; ${tappable ? "cursor: pointer;" : ""} ${border} }
        svg { flex: 0 0 auto; height: 112px; width: auto; }
        .info { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
        .name { font-size: ${c.name_font_size}px; font-weight: 500; color: var(--primary-text-color); }
        .pct { font-size: ${c.level_font_size}px; font-weight: 600; line-height: 1.1; color: var(--primary-text-color); }
        .status { font-size: ${c.status_font_size}px; font-weight: 600; color: ${alertColour || colour}; }
        .kg, .empty { color: var(--primary-text-color); }
        .kg { font-size: ${c.remaining_font_size}px; }
        .empty { font-size: ${c.empty_font_size}px; }
        .battery { font-size: ${c.battery_font_size}px; color: var(--secondary-text-color); }
        .v { font-weight: 600; }
      </style>
      <ha-card ${tappable ? 'role="button" tabindex="0"' : ""} aria-label="${this._name()} ${level === null ? "no reading" : `${Math.round(pct)} percent`}">
        <svg viewBox="0 0 76 150" aria-hidden="true">
          <defs><clipPath id="body"><path d="${body}"/></clipPath></defs>
          <g fill="none" stroke="var(--primary-text-color, #212121)" stroke-width="3" stroke-linejoin="round">
            <rect x="20" y="3" width="36" height="26" rx="3"/>
            <path d="M27 3 V29 M49 3 V29"/>
            <path d="M31 10 H45 M38 10 V27"/>
            <rect x="35" y="14" width="6" height="13" rx="1"/>
            <path d="M41 19 H45 M44.5 16 V23"/>
          </g>
          <path d="${body}" fill="var(--card-background-color, #fff)"/>
          <g clip-path="url(#body)">
            <rect x="${left}" y="${top + height - fill}" width="${width}" height="${fill}" fill="${colour}"/>
            ${markers}
          </g>
          <g fill="none" stroke="var(--primary-text-color, #212121)" stroke-width="3" stroke-linejoin="round">
            <path d="${body}"/>
            <path d="M6.5 50 H69.5 M6.5 116 H69.5"/>
            <path d="M20 138.5 V146 H56 V138.5"/>
          </g>
        </svg>
        <div class="info">
          <div class="name">${this._name()}</div>
          <div class="pct">${level === null ? "\u2013" : `${Math.round(pct)}%`}</div>
          ${status ? `<div class="status">${status}</div>` : ""}
          ${lines}
        </div>
      </ha-card>`;

    if (!tappable) return;
    const card = this.shadowRoot.querySelector("ha-card");
    const open = () =>
      this.dispatchEvent(
        new CustomEvent("hass-more-info", {
          detail: { entityId: c.tap_entity || c.entity },
          bubbles: true,
          composed: true,
        })
      );
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && open());
  }
}

customElements.define("gas-bottle-card", GasBottleCard);
// Old name kept so dashboards set up with it keep working.
if (!customElements.get("senso4s-gas-card")) customElements.define("senso4s-gas-card", class extends GasBottleCard {});
window.customCards = window.customCards || [];
window.customCards.push({
  type: "gas-bottle-card",
  name: "Gas Bottle",
  description: "A simple gas bottle card for any % or depth sensor. Gas left and battery fill in by themselves.",
  preview: true,
});
console.info(`%c GAS-BOTTLE-CARD %c ${VERSION} `, "background:#43a047;color:#fff", "");
