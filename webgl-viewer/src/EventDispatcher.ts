import {ErrorEventDetail, PickEventDetail, SelectionEventDetail, Tool, WebglViewerEventName} from "./common";

export class EventDispatcher {
    #element: HTMLElement;

    constructor(element: HTMLElement) {
        this.#element = element;
    }

     error(modelId: string, errorMessage: string, stackTrace: string): void {
        const event = new CustomEvent<ErrorEventDetail>(WebglViewerEventName.Error, {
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

    public selected(detail: SelectionEventDetail): void {
        const event = new CustomEvent<SelectionEventDetail>(WebglViewerEventName.Selection, {
            detail: detail,
            bubbles: true,
            composed: true
        });
        this.#element.dispatchEvent(event);
    }

    public picked(detail: PickEventDetail): void {
        const event = new CustomEvent<PickEventDetail>(detail.multiClick === undefined ? WebglViewerEventName.Pick : WebglViewerEventName.PickMultiClick, {
            detail: detail,
            bubbles: true,
            composed: true
        });
        this.#element.dispatchEvent(event);
    }

    public navigation(start: boolean): void {
        const event = new CustomEvent(start ? WebglViewerEventName.NavigationStart : WebglViewerEventName.NavigationEnd, {
            bubbles: true,
            composed: true
        });
        this.#element.dispatchEvent(event);
    }

    public dragStart(tool?: Tool): void {
        const event = new CustomEvent(WebglViewerEventName.DragStart, {
            detail: tool,
            bubbles: true,
            composed: true,
        });
        this.#element.dispatchEvent(event);
    }

    public dragEnd(tool?: Tool): void {
        const event = new CustomEvent(WebglViewerEventName.DragEnd, {
            detail: tool,
            bubbles: true,
            composed: true
        });
        this.#element.dispatchEvent(event);
    }

    public dispatch(event: CustomEvent): void {
        this.#element.dispatchEvent(event);
    }

    public subscribe(eventName: WebglViewerEventName, listener: (e: CustomEvent) => void): void {
        this.#element.addEventListener(eventName, listener as EventListener);
    }
}
