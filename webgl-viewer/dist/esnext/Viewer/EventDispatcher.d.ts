import { PickEventDetail, SelectionEventDetail, WebglViewerEventName } from "../interfaces";
export declare class EventDispatcher {
    private _element;
    constructor(_element: HTMLElement);
    error(message: string): void;
    selected(detail: SelectionEventDetail): void;
    picked(detail: PickEventDetail): void;
    navigation(start: boolean): void;
    dragStart(): void;
    dispatch(event: CustomEvent): void;
    subscribe(eventName: WebglViewerEventName, handler: () => void): void;
}
