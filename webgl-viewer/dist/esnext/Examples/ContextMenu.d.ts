import { PickEventDetail } from "../common";
import { WebglViewer } from "../WebglViewer";
export declare class ContextMenu {
    protected element: HTMLElement;
    protected viewer: WebglViewer;
    private selectionTool;
    constructor(element: HTMLElement, viewer: WebglViewer);
    protected subscribePicks(): void;
    protected initContent(eventDetail: PickEventDetail): void;
    protected show(eventDetail: PickEventDetail, element: HTMLElement): void;
    protected isShown(): boolean;
    protected hide(): void;
    protected switchSelectionTool(enabled: boolean): void;
    protected onPick(e: CustomEvent<PickEventDetail>): void;
}
