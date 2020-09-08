import { MouseButton, PickEventDetail, WebglViewerEventName } from "../interfaces";
import { WebglViewer } from "../Viewer/WebglViewer";
import { SelectionTool } from "../Viewer/Tools/SelectionTool";

export class ContextMenu {
    constructor(protected element: HTMLElement, protected viewer: WebglViewer) {
        this.viewer.addEventListener(WebglViewerEventName.Pick, e => this.onPick(e as CustomEvent<PickEventDetail>));
        this.viewer.addEventListener(WebglViewerEventName.NavigationStart, () => this.hide());
        this.viewer.addEventListener(WebglViewerEventName.DragStart, () => this.hide());
    }

    protected initContent(eventDetail: PickEventDetail): void {
        this.element.textContent = eventDetail.modelId + " : " + eventDetail.id;
    }

    protected show(eventDetail: PickEventDetail, element: HTMLElement): void {
        element.style.display = "flex";
        element.style.left = (eventDetail.screenPosition.x - element.clientWidth / 2) + "px";
        element.style.top = (eventDetail.screenPosition.y - element.clientHeight - 50) + "px";

        // prevent deselection when user clicks elsewhere to close context menu
        this.viewer.tools.get(SelectionTool).mouseButton = -1;
        this.viewer.tools.get(SelectionTool).touchCount = -1;
    }

    protected isShown(): boolean {
        return this.element.style.display !== "none";
    }

    protected hide(): void {
        this.element.style.display = "none";
        this.viewer.tools.get(SelectionTool).mouseButton = MouseButton.left;
        this.viewer.tools.get(SelectionTool).touchCount = 1;
    }

    protected onPick(e: CustomEvent<PickEventDetail>): void {
        if (e.detail.modelId && !this.isShown()) {
            this.initContent(e.detail);
            this.show(e.detail, this.element);
        }
        else
            this.hide();
    }
}
