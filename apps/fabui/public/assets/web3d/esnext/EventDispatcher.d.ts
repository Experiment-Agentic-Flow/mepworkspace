import { PickEventDetail, SelectionEventDetail, Web3DEventName } from "./common.js";
import { Tool } from "./Tools/Tool.js";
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
    subscribe(eventName: Web3DEventName, listener: (e: CustomEvent) => void): void;
    unsubscribe(eventName: Web3DEventName, listener: (e: CustomEvent) => void): void;
}
