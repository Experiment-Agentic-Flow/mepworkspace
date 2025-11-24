export class EventDispatcher {
    #element;
    constructor(element) {
        this.#element = element;
    }
    error(modelId, errorMessage, stackTrace) {
        const event = new CustomEvent("error" /* Web3DEventName.Error */, {
            detail: {
                modelId: modelId,
                errorMessage: errorMessage,
                stackTrace: stackTrace
            },
            bubbles: true,
            composed: true
        });
        this.#element.dispatchEvent(event);
    }
    selected(detail) {
        const event = new CustomEvent("selection" /* Web3DEventName.Selection */, {
            detail: detail,
            bubbles: true,
            composed: true
        });
        this.#element.dispatchEvent(event);
    }
    picked(detail) {
        const event = new CustomEvent(detail.multiClick === undefined ? "pick" /* Web3DEventName.Pick */ : "pickMultiClick" /* Web3DEventName.PickMultiClick */, {
            detail: detail,
            bubbles: true,
            composed: true
        });
        this.#element.dispatchEvent(event);
    }
    navigation(start) {
        const event = new CustomEvent(start ? "navigationstart" /* Web3DEventName.NavigationStart */ : "navigationend" /* Web3DEventName.NavigationEnd */, {
            bubbles: true,
            composed: true
        });
        this.#element.dispatchEvent(event);
    }
    dragStart(tool) {
        const event = new CustomEvent("dragstart" /* Web3DEventName.DragStart */, {
            detail: tool,
            bubbles: true,
            composed: true,
        });
        this.#element.dispatchEvent(event);
    }
    dragEnd(tool) {
        const event = new CustomEvent("dragend" /* Web3DEventName.DragEnd */, {
            detail: tool,
            bubbles: true,
            composed: true
        });
        this.#element.dispatchEvent(event);
    }
    dispatch(event) {
        this.#element.dispatchEvent(event);
    }
    subscribe(eventName, listener) {
        this.#element.addEventListener(eventName, listener);
    }
    unsubscribe(eventName, listener) {
        this.#element.removeEventListener(eventName, listener);
    }
}
//# sourceMappingURL=EventDispatcher.js.map