import { a0 as s, a2 as o, a1 as t } from "./index-Cu2kU0Tk.js";
import { M as c } from "./ModusIconMap-cf58ad3c-c4xvbPir.js";
const r = class {
  constructor(i) {
    s(this, i), this.iconClick = o(this, "iconClick"), this.name = void 0, this.size = "16", this.color = void 0;
  }
  onClick(i) {
    i.defaultPrevented || this.iconClick.emit(i);
  }
  render() {
    return t(c, { key: "b3f085a5fc6a58a2719003b50f875f90892cb749", icon: this.name, onClick: (i) => this.onClick(i), size: this.size, color: this.color });
  }
};
export {
  r as modus_icon
};
