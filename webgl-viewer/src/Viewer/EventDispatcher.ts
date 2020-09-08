import { PickEventDetail, SelectionEventDetail, WebglViewerEventName } from "../interfaces";

export class EventDispatcher {
    constructor(private _element: HTMLElement) {}

    public error(message: string): void {
        const log = {
            detail: message,
            bubbles: true,
            composed: true
        };
        console.error(message);
        this._element.dispatchEvent(new CustomEvent(WebglViewerEventName.Error, log));
    }

    public selected(detail: SelectionEventDetail): void {
        const event = new CustomEvent<SelectionEventDetail>(WebglViewerEventName.Selection, {
            detail: detail,
            bubbles: true,
            composed: true
        });
        this._element.dispatchEvent(event);
    }

    public picked(detail: PickEventDetail): void {
        const event = new CustomEvent<PickEventDetail>(WebglViewerEventName.Pick, {
            detail: detail,
            bubbles: true,
            composed: true
        });
        this._element.dispatchEvent(event);
    }

    public navigation(start: boolean): void {
        const event = new CustomEvent(start ? WebglViewerEventName.NavigationStart : WebglViewerEventName.NavigationEnd, {
            bubbles: true,
            composed: true
        });
        this._element.dispatchEvent(event);
    }

    public dragStart(): void {
        const event = new CustomEvent(WebglViewerEventName.DragStart, {
            bubbles: true,
            composed: true
        });
        this._element.dispatchEvent(event);
    }

    public dispatch(event: CustomEvent): void {
        this._element.dispatchEvent(event);
    }

    public subscribe(eventName: WebglViewerEventName, handler: () => void): void {
        this._element.addEventListener(eventName, handler);
    }
}
