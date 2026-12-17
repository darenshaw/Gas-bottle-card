const VERSION = "0.1.0";

const SUFFIXES = {
  remaining: ["sensor", "_gas_remaining"],
  battery: ["sensor", "_battery"],
  empty: ["sensor", "_estimated_empty"],
  low: ["binary_sensor", "_low_gas"],
  error: ["binary_sensor", "_error"],
  calibration: ["binary_sensor", "_needs_calibration"],
};

class Senso4sGasCard extends HTMLElement {
  static getStubConfig(hass) {
    const entity = Object.keys(hass.states).find(
      (e) => e.startsWith("sensor.") && e.endsWith("_gas_level")
    );
    return { entity: entity || "" };
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "entity", required: true, selector: { entity: { domain: "sensor" } } },
        { name: "name", selector: { text: {} } },
        {
          type: "grid",
          name: "",
          schema: [
            { name: "warning", selector: { number: { min: 0, max: 100, unit_of_measurement: "%" } } },
            { name: "critical", selector: { number: { min: 0, max: 100, unit_of_measurement: "%" } } },
          ],
        },
        { name: "show_details", selector: { boolean: {} } },
      ],
      computeLabel: (s) =>
        ({
          entity: "Gas level sensor",
          name: "Name (optional)",
          warning: "Amber below",
          critical: "Red below",
          show_details: "Show kg left, battery and estimated empty",
        })[s.name],
    };
  }

  setConfig(config) {
    if (!config.entity) throw new Error("Pick a gas level sensor");
    this._config = { warning: 30, critical: 10, show_details: true, ...config };
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._last = undefined;
  }

  set hass(hass) {
    this._hass = hass;
    const key = this._watched().map((e) => hass.states[e]?.state).join("|");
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
    const base = this._config.entity.replace(/^sensor\./, "").replace(/_gas_level$/, "");
    const [domain, suffix] = SUFFIXES[kind];
    return `${domain}.${base}${suffix}`;
  }

  _watched() {
    return [this._config.entity, ...Object.keys(SUFFIXES).map((k) => this._related(k))];
  }

  _num(entityId) {
    const s = this._hass.states[entityId];
    const n = s ? parseFloat(s.state) : NaN;
    return Number.isFinite(n) ? n : null;
  }

  _on(entityId) {
    return this._hass.states[entityId]?.state === "on";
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
    const s = this._hass.states[this._related("empty")];
    if (!s || ["unknown", "unavailable", ""].includes(s.state)) return null;
    const d = new Date(s.state);
    if (isNaN(d)) return null;
    return d.toLocaleDateString(this._hass.locale?.language, { day: "numeric", month: "short" });
  }

  _render() {
    const c = this._config;
    const level = this._num(c.entity);
    const pct = level === null ? 0 : Math.max(0, Math.min(100, level));
    const kg = this._num(this._related("remaining"));
    const battery = this._num(this._related("battery"));
    const empty = this._emptyText();
    const fault = this._on(this._related("error")) || this._on(this._related("calibration"));
    const low = this._on(this._related("low")) || (level !== null && level < c.critical);

    const colour =
      level === null ? "var(--disabled-text-color, #9e9e9e)"
      : level < c.critical ? "var(--error-color, #db4437)"
      : level < c.warning ? "var(--warning-color, #ffa600)"
      : "var(--success-color, #43a047)";

    const bodyTop = 34, bodyHeight = 100;
    const fillHeight = (bodyHeight * pct) / 100;
    const status = level === null ? "No reading" : fault ? "Check sensor" : low ? "Low gas" : "";

    const details = c.show_details
      ? `<div class="details">
          ${kg !== null ? `<div><span class="v">${kg.toFixed(1)}</span> kg left</div>` : ""}
          ${empty ? `<div>Empty ~ <span class="v">${empty}</span></div>` : ""}
          ${battery !== null ? `<div class="muted">Sensor battery ${Math.round(battery)}%</div>` : ""}
        </div>`
      : "";

    this.shadowRoot.innerHTML = `
      <style>
        ha-card { padding: 16px; display: flex; gap: 16px; align-items: center; height: 100%; box-sizing: border-box; cursor: pointer; }
        svg { flex: 0 0 auto; height: 112px; width: auto; }
        .info { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
        .name { font-size: 1rem; font-weight: 500; color: var(--primary-text-color); }
        .pct { font-size: 2.2rem; font-weight: 600; line-height: 1.1; color: var(--primary-text-color); }
        .status { font-weight: 600; color: ${colour}; }
        .details { font-size: 0.95rem; color: var(--primary-text-color); display: flex; flex-direction: column; gap: 2px; }
        .v { font-weight: 600; }
        .muted { color: var(--secondary-text-color); font-size: 0.85rem; }
      </style>
      <ha-card role="button" tabindex="0" aria-label="${this._name()} ${level === null ? "no reading" : `${Math.round(pct)} percent`}">
        <svg viewBox="0 0 64 146" aria-hidden="true">
          <defs><clipPath id="body"><rect x="6" y="${bodyTop}" width="52" height="${bodyHeight}" rx="14"/></clipPath></defs>
          <rect x="22" y="4" width="20" height="10" rx="3" fill="none" stroke="var(--secondary-text-color, #727272)" stroke-width="3"/>
          <path d="M14 34 Q14 16 32 16 Q50 16 50 34" fill="none" stroke="var(--secondary-text-color, #727272)" stroke-width="3"/>
          <g clip-path="url(#body)">
            <rect x="6" y="${bodyTop + bodyHeight - fillHeight}" width="52" height="${fillHeight}" fill="${colour}"/>
          </g>
          <rect x="6" y="${bodyTop}" width="52" height="${bodyHeight}" rx="14" fill="none" stroke="var(--primary-text-color, #212121)" stroke-width="3"/>
          <rect x="12" y="136" width="40" height="6" rx="2" fill="var(--secondary-text-color, #727272)"/>
        </svg>
        <div class="info">
          <div class="name">${this._name()}</div>
          <div class="pct">${level === null ? "–" : `${Math.round(pct)}%`}</div>
          ${status ? `<div class="status">${status}</div>` : ""}
          ${details}
        </div>
      </ha-card>`;

    const card = this.shadowRoot.querySelector("ha-card");
    const open = () =>
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: c.entity }, bubbles: true, composed: true }));
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && open());
  }
}

customElements.define("senso4s-gas-card", Senso4sGasCard);
window.customCards = window.customCards || [];
window.customCards.push({
  type: "senso4s-gas-card",
  name: "Senso4s Gas Bottle",
  description: "A simple gas bottle card for Senso4s scales.",
  preview: true,
});
console.info(`%c SENSO4S-GAS-CARD %c ${VERSION} `, "background:#43a047;color:#fff", "");
