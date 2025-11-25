import { a0 as s, a2 as d, a1 as a } from "./index-DS8g1vXN.js";
import { g as i } from "./utils-3803a333-BHfOCr_Q.js";
const l = '.modus-slider{display:flex;flex-direction:column;font-family:"Open Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";height:1.5rem;justify-content:center}.modus-slider .slider{appearance:none;background:linear-gradient(to right, var(--modus-slider-range-bg, #0063a3) var(--value-percent, 0%), var(--modus-slider-range-disabled-bg, #e0e1e9) var(--value-percent, 0%));border-radius:0.5rem;height:0.5rem}.modus-slider label{color:var(--modus-body-color, #252a2e);font-size:0.75rem;margin-bottom:0.25rem}.modus-slider label span{color:var(--modus-body-color, #252a2e);margin:0.25rem}.modus-slider .slider::-webkit-slider-thumb{appearance:none;background:#fff;border:0.125rem solid var(--modus-slider-thumb-border-color, #217cbb);border-radius:50%;cursor:pointer;height:1rem;transition:0.2s background;width:1rem}.modus-slider .slider::-webkit-slider-thumb:hover{background:var(--modus-slider-thumb-border-color, #217cbb)}.modus-slider .slider::-moz-range-thumb{background:#fff;border:0.125rem solid var(--modus-slider-thumb-border-color, #217cbb);border-radius:50%;cursor:pointer;height:1rem;transition:0.2s background;width:1rem}.modus-slider .slider::-moz-range-thumb:hover{background:var(--modus-slider-thumb-border-color, #217cbb)}.modus-slider.disabled{opacity:0.9;pointer-events:none}.modus-slider.disabled .slider{background:linear-gradient(to right, var(--modus-slider-thumb-disabled-border-color, #b7b9c3) var(--value-percent, 0%), var(--modus-slider-range-disabled-bg, #e0e1e9) var(--value-percent, 0%))}.modus-slider.disabled .slider::-webkit-slider-thumb{background:var(--modus-slider-thumb-disabled-bg, #cbcdd6);border-color:var(--modus-slider-thumb-disabled-border-color, #b7b9c3)}@media (forced-colors: active){.slider{border:1px solid transparent}}', t = l, o = class {
  constructor(r) {
    s(this, r), this.valueChange = d(this, "valueChange"), this.valueInput = d(this, "valueInput"), this.sliderId = i() + "_slider", this.ariaLabel = void 0, this.disabled = !1, this.label = void 0, this.maxValue = 100, this.minValue = 0, this.value = "50", this.valuePercent = void 0, this.updateValuePercent();
  }
  componentWillLoad() {
    this.updateValuePercent();
  }
  updateValuePercent() {
    this.valuePercent = (Number(this.value) - this.minValue) / (this.maxValue - this.minValue) * 100;
  }
  handleOnChange(r) {
    const e = r.currentTarget.value;
    this.value = e, this.valueChange.emit(e);
  }
  handleOnInput(r) {
    const e = r.currentTarget.value;
    this.value = e, this.valueInput.emit(e);
  }
  render() {
    const r = `modus-slider ${this.disabled ? "disabled" : ""}`;
    return a("div", { key: "d3b1022ee8577c49f5b45dbe0d950d2afc19dc1d", "aria-disabled": this.disabled ? "true" : void 0, "aria-label": this.ariaLabel || void 0, class: r, style: { "--value-percent": `${this.valuePercent}%`, marginBottom: "50px", marginTop: "50px" } }, this.label && a("label", { htmlFor: this.sliderId }, this.label), a("input", { key: "c0a52b06d4edde6e0a276b9a4d3cf218d0c7e073", class: "slider", disabled: this.disabled, id: this.sliderId, max: this.maxValue, min: this.minValue, onChange: (e) => this.handleOnChange(e), onInput: (e) => this.handleOnInput(e), type: "range", value: this.value }));
  }
  static get watchers() {
    return {
      value: ["updateValuePercent"]
    };
  }
};
o.style = t;
export {
  o as modus_slider
};
