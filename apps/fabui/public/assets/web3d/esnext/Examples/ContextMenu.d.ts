import { PickEventDetail } from "../common.js";
import { Web3DViewer } from "../Web3DViewer.js";
export declare class ContextMenu {
    protected element: HTMLElement;
    protected viewer: Web3DViewer;
    private selectionTool;
    constructor(element: HTMLElement, viewer: Web3DViewer);
    protected subscribePicks(): void;
    protected initContent(eventDetail: PickEventDetail): void;
    protected show(eventDetail: PickEventDetail, element: HTMLElement): void;
    protected isShown(): boolean;
    protected hide(): void;
    protected switchSelectionTool(enabled: boolean): void;
    protected onPick(e: CustomEvent<PickEventDetail>): void;
}
