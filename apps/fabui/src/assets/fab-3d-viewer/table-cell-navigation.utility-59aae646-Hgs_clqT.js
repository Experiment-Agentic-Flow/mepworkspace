import { p as t, e as r, K as d, g as v, q as u, f as E } from "./modus-table.constants-3cf5de92-BhyjM4ON.js";
function f(a) {
  var o, i;
  const { eventKey: s, cellElement: l } = a;
  let e;
  const c = l.closest("tr"), n = Array.prototype.indexOf.call(c.children, l);
  switch (s == null ? void 0 : s.toLowerCase()) {
    case E:
    case u:
      e = (o = l.parentElement.nextSibling) === null || o === void 0 ? void 0 : o.children[n], e ? e.focus() : l.focus();
      break;
    case v:
      l.focus();
      break;
    case d:
      e = l.nextSibling, e == null || e.focus();
      break;
    case r:
      e = l.previousSibling, e == null || e.focus();
      break;
    case t:
      e = (i = l.parentElement.previousSibling) === null || i === void 0 ? void 0 : i.children[n], e == null || e.focus();
      break;
  }
}
export {
  f as N
};
