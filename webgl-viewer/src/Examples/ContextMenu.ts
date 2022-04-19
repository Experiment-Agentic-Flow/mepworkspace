import { PickEventDetail, WebglViewerEventName } from "../common";
import { WebglViewer } from "../WebglViewer";
import { SelectionTool } from "../Tools/SelectionTool";
import { PickingTool } from "../Tools/PickingTool";
import {Key} from "ts-key-enum";

export class ContextMenu {
    private selectionTool: SelectionTool;

    constructor(protected element: HTMLElement, protected viewer: WebglViewer) {
        this.selectionTool = this.viewer.tools.get(SelectionTool);
        this.viewer.tools.get(PickingTool).enabled = true;
        this.subscribePicks();
        this.viewer.addEventListener(WebglViewerEventName.NavigationStart, () => this.hide());
        this.viewer.addEventListener(WebglViewerEventName.DragStart, () => this.hide());
        document.addEventListener("keydown", (e) => {
            if (e.code === Key.Escape) this.hide();
        });
    }

    protected subscribePicks(): void {
        // use WebglViewerEventName.PickMultiClick i.e. if you need to react to both, single and double click (triple?)
        this.viewer.addEventListener(WebglViewerEventName.Pick, e => this.onPick(e as CustomEvent<PickEventDetail>));
    }

    protected initContent(eventDetail: PickEventDetail): void {
        this.element.textContent = eventDetail.modelId + " : " + eventDetail.id;
    }

    protected show(eventDetail: PickEventDetail, element: HTMLElement): void {
        element.style.display = "flex";
        element.style.left = (eventDetail.screenPosition.x - element.clientWidth / 2) + "px";
        element.style.top = (eventDetail.screenPosition.y - element.clientHeight - 50) + "px";

        // prevent deselection when user clicks elsewhere to close context menu
        this.switchSelectionTool(false);
    }

    protected isShown(): boolean {
        return this.element.style.display !== "none";
    }

    protected hide(): void {
        if (this.isShown()) {
            this.element.style.display = "none";
            this.switchSelectionTool(true);
        }
    }

    protected switchSelectionTool(enabled: boolean): void {
        setTimeout(() => (this.selectionTool.enabled = enabled), 0);
    }

    protected onPick(e: CustomEvent<PickEventDetail>): void {
        if (e.detail.modelId && !this.isShown()) {
            if (this.selectionTool.enabled) {
                this.initContent(e.detail);
                this.show(e.detail, this.element);
            }
        }
        else
            this.hide();
    }
}
