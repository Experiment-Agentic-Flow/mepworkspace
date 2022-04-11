import { PickEventDetail, SelectionEventDetail, Tool, WebglViewerEventName } from "./common";
export declare class EventDispatcher {
    #private;
    constructor(element: HTMLElement);
    error(modelId: string, errorMessage: string, stackTrace: string): void;
    selected(detail: SelectionEventDetail): void;
    picked(detail: PickEventDetail): void;
    navigation(start: boolean): void;
    dragStart(tool?: Tool): void;
    dragEnd(tool?: Tool): void;
    dispatch(event: CustomEvent): void;
    subscribe(eventName: WebglViewerEventName, listener: (e: CustomEvent) => void): void;
}
