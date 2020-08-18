export class EventDispatcher {
    constructor(_element) {
        this._element = _element;
    }
    error(message) {
        const log = {
            detail: message,
            bubbles: true,
            composed: true
        };
        console.error(message);
        this._element.dispatchEvent(new CustomEvent("error" /* Error */, log));
    }
    selected(detail) {
        const event = new CustomEvent("selection" /* Selection */, {
            detail: detail,
            bubbles: true,
            composed: true
        });
        this._element.dispatchEvent(event);
    }
    picked(detail) {
        const event = new CustomEvent("pick" /* Pick */, {
            detail: detail,
            bubbles: true,
            composed: true
        });
        this._element.dispatchEvent(event);
    }
    navigation(start) {
        const event = new CustomEvent(start ? "navigationstart" /* NavigationStart */ : "navigationend" /* NavigationEnd */, {
            bubbles: true,
            composed: true
        });
        this._element.dispatchEvent(event);
    }
    dragStart() {
        const event = new CustomEvent("dragstart" /* DragStart */, {
            bubbles: true,
            composed: true
        });
        this._element.dispatchEvent(event);
    }
    dispatch(event) {
        this._element.dispatchEvent(event);
    }
    subscribe(eventName, handler) {
        this._element.addEventListener(eventName, handler);
    }
}
//# sourceMappingURL=EventDispatcher.js.map