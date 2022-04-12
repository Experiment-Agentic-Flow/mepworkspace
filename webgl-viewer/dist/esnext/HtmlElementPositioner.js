var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _HtmlElementPositioner_htmlObjects, _HtmlElementPositioner_api;
export class HtmlElementPositioner {
    constructor(api) {
        _HtmlElementPositioner_htmlObjects.set(this, void 0);
        _HtmlElementPositioner_api.set(this, void 0);
        __classPrivateFieldSet(this, _HtmlElementPositioner_api, api, "f");
        __classPrivateFieldSet(this, _HtmlElementPositioner_htmlObjects, new Set(), "f");
        __classPrivateFieldGet(this, _HtmlElementPositioner_api, "f").renderingManager.addBeforeRenderListener(() => this.update());
    }
    addElement(object) {
        if (!__classPrivateFieldGet(this, _HtmlElementPositioner_htmlObjects, "f").has(object)) {
            __classPrivateFieldGet(this, _HtmlElementPositioner_api, "f").container.appendChild(object);
            __classPrivateFieldGet(this, _HtmlElementPositioner_htmlObjects, "f").add(object);
        }
    }
    removeElement(object) {
        if (__classPrivateFieldGet(this, _HtmlElementPositioner_htmlObjects, "f").has(object)) {
            __classPrivateFieldGet(this, _HtmlElementPositioner_api, "f").container.removeChild(object);
            __classPrivateFieldGet(this, _HtmlElementPositioner_htmlObjects, "f").delete(object);
        }
    }
    update() {
        const parentClientRect = __classPrivateFieldGet(this, _HtmlElementPositioner_api, "f").container.getBoundingClientRect();
        for (const htmlObject of __classPrivateFieldGet(this, _HtmlElementPositioner_htmlObjects, "f"))
            htmlObject.updatePosition(parentClientRect);
    }
}
_HtmlElementPositioner_htmlObjects = new WeakMap(), _HtmlElementPositioner_api = new WeakMap();
//# sourceMappingURL=HtmlElementPositioner.js.map