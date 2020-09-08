import { PickEventDetail } from "../interfaces";
import { WebglViewer } from "../Viewer/WebglViewer";
export declare class ContextMenu {
    protected element: HTMLElement;
    protected viewer: WebglViewer;
    constructor(element: HTMLElement, viewer: WebglViewer);
    protected initContent(eventDetail: PickEventDetail): void;
    protected show(eventDetail: PickEventDetail, element: HTMLElement): void;
    protected isShown(): boolean;
    protected hide(): void;
    protected onPick(e: CustomEvent<PickEventDetail>): void;
}
