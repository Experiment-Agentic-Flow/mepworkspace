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
var _EventDispatcher_element;
export class EventDispatcher {
    constructor(element) {
        _EventDispatcher_element.set(this, void 0);
        __classPrivateFieldSet(this, _EventDispatcher_element, element, "f");
    }
    error(modelId, errorMessage, stackTrace) {
        const event = new CustomEvent("error" /* Error */, {
            detail: {
                modelId: modelId,
                errorMessage: errorMessage,
                stackTrace: stackTrace
            },
            bubbles: true,
            composed: true
        });
        __classPrivateFieldGet(this, _EventDispatcher_element, "f").dispatchEvent(event);
    }
    selected(detail) {
        const event = new CustomEvent("selection" /* Selection */, {
            detail: detail,
            bubbles: true,
            composed: true
        });
        __classPrivateFieldGet(this, _EventDispatcher_element, "f").dispatchEvent(event);
    }
    picked(detail) {
        const event = new CustomEvent(detail.multiClick === undefined ? "pick" /* Pick */ : "pickMultiClick" /* PickMultiClick */, {
            detail: detail,
            bubbles: true,
            composed: true
        });
        __classPrivateFieldGet(this, _EventDispatcher_element, "f").dispatchEvent(event);
    }
    navigation(start) {
        const event = new CustomEvent(start ? "navigationstart" /* NavigationStart */ : "navigationend" /* NavigationEnd */, {
            bubbles: true,
            composed: true
        });
        __classPrivateFieldGet(this, _EventDispatcher_element, "f").dispatchEvent(event);
    }
    dragStart(tool) {
        const event = new CustomEvent("dragstart" /* DragStart */, {
            detail: tool,
            bubbles: true,
            composed: true,
        });
        __classPrivateFieldGet(this, _EventDispatcher_element, "f").dispatchEvent(event);
    }
    dragEnd(tool) {
        const event = new CustomEvent("dragend" /* DragEnd */, {
            detail: tool,
            bubbles: true,
            composed: true
        });
        __classPrivateFieldGet(this, _EventDispatcher_element, "f").dispatchEvent(event);
    }
    dispatch(event) {
        __classPrivateFieldGet(this, _EventDispatcher_element, "f").dispatchEvent(event);
    }
    subscribe(eventName, listener) {
        __classPrivateFieldGet(this, _EventDispatcher_element, "f").addEventListener(eventName, listener);
    }
}
_EventDispatcher_element = new WeakMap();
//# sourceMappingURL=EventDispatcher.js.map