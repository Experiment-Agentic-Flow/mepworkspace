import { a0 as w, a2 as r, a1 as s, a4 as y } from "./index-DS8g1vXN.js";
import { M as x } from "./ModusIconMap-cf58ad3c-BkpIfCkg.js";
import { T as S } from "./modus-content-tree.constants-b1c2cf71-BtHOHF00.js";
const D = '.tree-item{align-items:center;background-color:var(--modus-tree-view-item-bg, #fff);border:0.0625rem solid var(--modus-tree-view-item-border-color, #e0e1e9);color:var(--modus-tree-view-item-color, #252a2e);cursor:pointer;display:flex;fill:var(--modus-tree-view-item-color, #252a2e);flex-direction:row;font-family:"Open Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";font-size:1rem;justify-content:space-between;min-height:2.375rem;user-select:none;width:100%}.tree-item svg path{fill:var(--modus-tree-view-item-color, #252a2e)}.tree-item .icon-chevron-right-thick path,.tree-item .icon-chevron-down-thick path{fill:var(--modus-chevron-color, #90939f)}.tree-item.borderless{border:none}.tree-item.disabled{color:var(--modus-tree-view-item-disabled-color, rgba(37, 42, 46, 0.3019607843));cursor:default !important}.tree-item.disabled svg path{fill:var(--modus-tree-view-item-disabled-color, rgba(37, 42, 46, 0.3019607843))}.tree-item.drop-allow{box-shadow:0 -2px 0 var(--modus-tree-view-item-drag-border-color, #217cbb) !important}.tree-item.drop-block{box-shadow:0 -2px 0 var(--modus-tree-view-item-drag-error-border-color, #da212c) !important}.tree-item .d-none{display:none !important}.tree-item .hidden{visibility:hidden}.tree-item:hover:not(.disabled){background-color:var(--modus-tree-view-item-hover-bg, #e0e1e9)}.tree-item .icon-slot{align-items:center;display:flex;justify-content:center;margin-left:0.3rem;width:1.5rem}.tree-item .icon-slot.drag-icon{cursor:grab !important;width:1rem}.tree-item .icon-slot.drag-icon svg{height:1rem;width:1rem}.tree-item .icon-slot .inline-flex{display:inline-flex}.tree-item .icon-slot .rotate-right{transform:rotate(-90deg)}.tree-item .label-slot{overflow:hidden;padding-left:0.5rem;padding-right:0.5rem;text-overflow:ellipsis;white-space:nowrap;width:100%}.tree-item.large{min-height:2.875rem}.tree-item.selected{background-color:var(--modus-tree-view-item-selected-bg, #dcedf9);border-color:var(--modus-tree-view-item-selected-border-color, #dcedf9)}.tree-item.small{font-size:0.75rem;min-height:1.875rem}.tree-item-container{display:flex;flex-direction:column;position:relative}.tree-item-container.selected-indicator::before{box-shadow:inset 0.3rem 0 0 0 var(--modus-tree-view-item-selected-indicator-color, #217cbb);content:"";height:100%;left:0;position:absolute;right:0;width:0.3rem;z-index:5}.tree-item-group{display:none;margin:0;padding:0;width:100%}.tree-item-group.expanded{display:block}.tree-item.is-children{border-bottom:none;border-top:none}.tree-item.expanded{border-bottom:none}.tree-item.is-last-child{border-bottom:0.0625rem solid var(--modus-tree-view-item-border-color, #e0e1e9)}', E = D;
var L = function(e, t) {
  var i = {};
  for (var o in e)
    Object.prototype.hasOwnProperty.call(e, o) && t.indexOf(o) < 0 && (i[o] = e[o]);
  if (e != null && typeof Object.getOwnPropertySymbols == "function")
    for (var d = 0, o = Object.getOwnPropertySymbols(e); d < o.length; d++)
      t.indexOf(o[d]) < 0 && Object.prototype.propertyIsEnumerable.call(e, o[d]) && (i[o[d]] = e[o[d]]);
  return i;
};
const O = class {
  constructor(e) {
    w(this, e), this.checkboxClick = r(this, "checkboxClick"), this.itemLabelChange = r(this, "itemLabelChange"), this.itemClick = r(this, "itemClick"), this.itemSelectionChange = r(this, "itemSelectionChange"), this.itemExpandToggle = r(this, "itemExpandToggle"), this.itemAdded = r(this, "itemAdded"), this.actionClick = r(this, "actionClick"), this.SLOT_COLLAPSE_ICON = "collapseIcon", this.SLOT_DRAG_ICON = "dragIcon", this.SLOT_EXPAND_ICON = "expandIcon", this.SLOT_ITEM_ICON = "itemIcon", this.SLOT_LABEL = "label", this.CustomSlot = (t) => {
      var { name: i, className: o, defaultContent: d, display: a = !0 } = t, l = L(t, ["name", "className", "defaultContent", "display"]);
      const c = !this.slots.has(i) && d;
      return s("div", Object.assign({}, l, { class: `${o || ""} ${a ? "" : "d-none"}` }), s("slot", { name: i, onSlotchange: () => this.handleDefaultSlotChange() }), c && d);
    }, this.disabled = void 0, this.draggableItem = void 0, this.droppableItem = void 0, this.editable = void 0, this.label = void 0, this.nodeId = void 0, this.tabIndexValue = 0, this.actions = void 0, this.isLastChild = void 0, this.isExpanded = void 0, this.isChildren = void 0, this.childrenIds = void 0, this.forceUpdate = {}, this.slots = /* @__PURE__ */ new Map();
  }
  handleActionBarClick(e) {
    const t = e.detail.actionId;
    this.actionClick.emit({ actionId: t }), e.stopPropagation(), e.preventDefault();
  }
  connectedCallback() {
    this.options && this.options.onItemAdd(this.element);
  }
  componentDidRender() {
    this.refLabelInput && this.editable && this.refLabelInput.focusInput(), this.element.querySelectorAll("modus-tree-view-item").forEach((t) => {
      t.setChildren();
    });
  }
  async setChildren() {
    this.isChildren = !0;
  }
  componentWillLoad() {
    this.itemAdded.emit(this.element), this.handleDefaultSlotChange();
  }
  disconnectedCallback() {
    var e;
    (e = this.options) === null || e === void 0 || e.onItemDelete(this.nodeId);
  }
  /** Focus the tree item */
  async focusItem() {
    this.refItemContent.focus();
  }
  /** Focus the checkbox inside a tree item */
  async focusCheckbox() {
    this.refCheckbox && this.refCheckbox.focusCheckbox();
  }
  getChildrenIds() {
    return Array.from(this.element.children).map((e) => e.nodeId).filter((e) => e);
  }
  handleCheckboxClick(e) {
    if (this.shouldHandleEvent(e)) {
      const { onCheckboxSelection: t, hasItemChecked: i } = this.options;
      t(this.nodeId), this.checkboxClick.emit(i(this.nodeId));
    }
  }
  handleDefaultKeyDown(e, t) {
    switch (e.code) {
      case "Space":
      case "Enter":
        t(), e.preventDefault();
        break;
    }
  }
  handleDefaultSlotChange() {
    const e = this.element.querySelectorAll("[slot]"), t = /* @__PURE__ */ new Map();
    let i = e.length !== this.slots.size;
    e.forEach((o) => {
      t.set(o.slot, !0), i = !this.slots.get(o.slot) || i;
    }), i && (this.slots = new Map(t));
  }
  handleDrag(e) {
    if (this.shouldHandleEvent(e)) {
      e.preventDefault();
      const t = this.refItemContent.cloneNode(!0);
      this.options.onItemDrag(this.nodeId, t, e);
    }
  }
  handleDragKeyDown(e) {
    const t = this.refItemContent.cloneNode(!0);
    this.options.onItemDragClick(this.nodeId, t, e);
  }
  handleExpandToggle(e) {
    if (this.shouldHandleEvent(e)) {
      const { onItemExpandToggle: t, hasItemExpanded: i } = this.options;
      t(this.nodeId), this.isExpanded = i(this.nodeId), this.itemExpandToggle.emit(i(this.nodeId));
    }
  }
  handleFocus() {
    const { onItemFocus: e, hasItemFocus: t } = this.options || {};
    t(this.nodeId) || e(this.nodeId);
  }
  handleItemClick(e) {
    if (!e.defaultPrevented && this.shouldHandleEvent(e)) {
      const { onItemSelection: t, hasItemSelected: i } = this.options;
      t(this.nodeId, e), this.itemClick.emit(i(this.nodeId)), e.ctrlKey || this.itemSelectionChange.emit({ isSelected: i(this.nodeId), nodeId: this.nodeId });
    }
  }
  handleKeyDownTreeItem(e) {
    if (!e.defaultPrevented)
      switch (e.code) {
        case "Space":
          this.handleExpandToggle(e), e.preventDefault(), e.stopPropagation();
          break;
        case "Enter":
          this.draggableItem || (this.handleItemClick(e), e.stopPropagation());
          break;
      }
  }
  handleLabelInputClick(e) {
    e.stopPropagation();
  }
  handleLabelInputBlur() {
    this.updateLabelInput();
  }
  handleLabelInputKeyDown(e) {
    switch (e.code) {
      case "Enter":
        e.preventDefault(), this.itemLabelChange.emit(this.refLabelInput.value), this.updateLabelInput();
        break;
    }
  }
  handlePropDisabledChange(e) {
    var t;
    (t = this.options) === null || t === void 0 || t.onItemUpdate({ nodeId: this.nodeId, disabled: e });
  }
  handlePropNodeIdChange(e, t) {
    var i;
    (i = this.options) === null || i === void 0 || i.onItemUpdate({ nodeId: e }, { nodeId: t });
  }
  handleRefItemContent(e) {
    var t;
    this.refItemContent = e, (t = this.options) === null || t === void 0 || t.onItemUpdate({ nodeId: this.nodeId, content: e });
  }
  handleTreeSlotChange() {
    var e, t;
    const i = this.getChildrenIds(), o = this.childrenIds && i ? this.childrenIds.length !== i.filter((d) => this.childrenIds.includes(d)).length : ((e = this.childrenIds) === null || e === void 0 ? void 0 : e.length) !== (i == null ? void 0 : i.length);
    if (this.options) {
      const { onItemUpdate: d, multiCheckboxSelection: a, onCheckboxSelection: l } = this.options;
      d({ nodeId: this.nodeId, children: [...i] }), !((t = this.childrenIds) === null || t === void 0) && t.length && this.childrenIds.length !== (i == null ? void 0 : i.length) && a && l(this.nodeId, !0);
    }
    this.childrenIds = o ? [...i] : this.childrenIds;
  }
  /**
   * @internal
   */
  async initTreeViewItem(e) {
    var t;
    this.options = Object.assign({}, e), this.handleTreeSlotChange(), this.updateComponent(), this.setDraggableState((t = this === null || this === void 0 ? void 0 : this.options) === null || t === void 0 ? void 0 : t.draggable), this.tabIndexValue = this.options.disableTabbing ? -1 : this.tabIndexValue;
  }
  rootOptions() {
    var e;
    if (this.options) {
      const { checkboxSelection: t, multiCheckboxSelection: i, showSelectionIndicator: o, size: d, borderless: a, draggable: l, getLevel: c, hasItemSelected: p, hasItemDisabled: m, hasItemIndeterminate: f, hasItemExpanded: h, hasItemChecked: I } = this.options, g = p(this.nodeId), b = I(this.nodeId), u = f(this.nodeId), v = h(this.nodeId), C = c(this.nodeId), n = m(this.nodeId), k = o(this.nodeId);
      return {
        selected: g,
        checked: b,
        indeterminate: u,
        expanded: v,
        expandable: !!(!((e = this.childrenIds) === null || e === void 0) && e.length),
        level: C,
        checkboxSelection: t,
        multiCheckboxSelection: i,
        size: d,
        borderless: a,
        draggable: l,
        isDisabled: n,
        selectionIndicator: k
      };
    } else
      return {
        level: 1
      };
  }
  shouldHandleEvent(e) {
    return e && e.stopPropagation(), this.options && !this.options.hasItemDisabled(this.nodeId);
  }
  /**
   * @internal
   */
  async updateComponent() {
    this.forceUpdate = Object.assign({}, this.forceUpdate);
  }
  updateLabelInput() {
    this.refLabelInput && (this.label = this.refLabelInput.value), this.refLabelInput = null, this.editable = !1;
  }
  setDraggableState(e = !1) {
    this.draggableItem === !1 || this.droppableItem === !1 || e && (this.draggableItem = this.droppableItem = e);
  }
  render() {
    var e;
    const { selected: t, checked: i, indeterminate: o, expanded: d, expandable: a, level: l, checkboxSelection: c, multiCheckboxSelection: p, size: m, borderless: f, isDisabled: h, selectionIndicator: I } = this.rootOptions(), g = Object.assign(Object.assign({ "aria-level": l, "aria-selected": t ? "true" : "false", "aria-disabled": h ? "true" : "false" }, a ? { "aria-expanded": d ? "true" : "false" } : {}), { role: "treeitem" }), b = `${S.get(m || "standard")}`, u = h ? -1 : this.tabIndexValue, v = `tree-item ${this.isExpanded ? "expanded" : ""} ${this.isChildren ? "is-children" : ""} ${this.isLastChild && !this.isExpanded ? "is-last-child" : ""}${t ? "selected" : ""} ${b} ${h ? "disabled" : ""} ${f ? "borderless" : ""}`, C = `tree-item-group ${b} ${d ? "expanded" : ""}`;
    return s("li", Object.assign({ key: "66f25c208cc804fc4b41c0da439c7ab275b4be21" }, g, { class: `tree-item-container${I ? " selected-indicator" : ""}` }), s("div", { key: "8df2446aae9a07294808a244e6bc537f21913fb6", class: v, onFocus: () => this.handleFocus(), onClick: (n) => this.handleItemClick(n), onKeyDown: (n) => this.handleKeyDownTreeItem(n), ref: (n) => this.handleRefItemContent(n), tabindex: u }, s(this.CustomSlot, { key: "3a9cb2baa6dbc43ec7612616c8bef333b5f0e4d3", className: `icon-slot drag-icon${this.draggableItem ? "" : " hidden"}`, defaultContent: s(x, { icon: "drag_indicator" }), name: this.SLOT_DRAG_ICON, tabIndex: 0, onKeyDown: (n) => this.handleDragKeyDown(n), onMouseDown: (n) => this.handleDrag(n) }), s("div", { key: "cad610cca1e1f74d11a972c1eba6895b654528bf", "aria-disabled": "true", style: { paddingLeft: `${(l - 1) * 0.5}rem` } }), s("div", { key: "8b4c46ecf5e37add0cc3a4fb4e310801db5445a4", class: `icon-slot${a ? "" : " hidden"}`, onClick: (n) => this.handleExpandToggle(n), onKeyDown: (n) => this.handleDefaultKeyDown(n, () => this.handleExpandToggle(n)), tabindex: a ? u : -1 }, s(this.CustomSlot, { key: "5a59580f1c6fad6ed51c00a218c6f5415491c110", className: "inline-flex rotate-right", defaultContent: s(x, { icon: "expand_more", size: "24" }), display: !d, name: this.SLOT_EXPAND_ICON }), s(this.CustomSlot, { key: "3817355d6c5eec6aa69e5ff63dbb2f9f1224059d", className: "inline-flex", defaultContent: s(x, { icon: "expand_more", size: "24" }), display: d, name: this.SLOT_COLLAPSE_ICON })), (c || p) && s("div", { class: "icon-slot" }, s("modus-checkbox", { checked: i, disabled: h, indeterminate: o, onClick: (n) => this.handleCheckboxClick(n), onKeyDown: (n) => this.handleDefaultKeyDown(n, () => this.handleCheckboxClick(n)), ref: (n) => this.refCheckbox = n })), s(this.CustomSlot, { key: "fd9a47f0c804bfc91e57a160315c2c3f53620766", className: "icon-slot", name: this.SLOT_ITEM_ICON, display: this.slots.has(this.SLOT_ITEM_ICON) }), s("div", { key: "c619bf115bd882fef9004921f52e3c62315badd6", role: "heading", "aria-level": l, class: "label-slot" }, s(this.CustomSlot, { key: "786117373240aee1372a50e6a753ddadd3c24eed", role: "button", name: this.SLOT_LABEL, defaultContent: this.editable ? s("modus-text-input", { size: m == "large" ? "large" : "medium", autoFocusInput: !0, tabindex: 0, ref: (n) => this.refLabelInput = n, value: this.label, onClick: (n) => this.handleLabelInputClick(n), onBlur: () => this.handleLabelInputBlur(), onKeyDown: (n) => this.handleLabelInputKeyDown(n) }) : this.label })), ((e = this.actions) === null || e === void 0 ? void 0 : e.length) > 0 && s("modus-action-bar", { "visible-item-count": 3, actions: this.actions })), s("ul", { key: "a9662342d431ca6dcb99d903363e3d217392deb5", class: C, role: "tree" }, s("slot", { key: "a36e74f4cb16d416ed4805665f0ec3973bdefcf3", onSlotchange: () => this.handleTreeSlotChange() })));
  }
  get element() {
    return y(this);
  }
  static get watchers() {
    return {
      disabled: ["handlePropDisabledChange"],
      nodeId: ["handlePropNodeIdChange"]
    };
  }
};
O.style = E;
export {
  O as modus_tree_view_item
};
