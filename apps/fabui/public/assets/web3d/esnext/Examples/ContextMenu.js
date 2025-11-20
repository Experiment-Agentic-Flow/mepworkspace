import { SelectionTool } from "../Tools/SelectionTool.js";
import { PickingTool } from "../Tools/PickingTool.js";
import { Key } from "ts-key-enum";
export class ContextMenu {
    element;
    viewer;
    selectionTool;
    constructor(element, viewer) {
        this.element = element;
        this.viewer = viewer;
        this.selectionTool = this.viewer.tools.get(SelectionTool);
        this.viewer.tools.get(PickingTool).enabled = true;
        this.subscribePicks();
        this.viewer.addEventListener("navigationstart" /* Web3DEventName.NavigationStart */, () => this.hide());
        this.viewer.addEventListener("dragstart" /* Web3DEventName.DragStart */, () => this.hide());
        document.addEventListener("keydown", (e) => {
            if (e.code === Key.Escape)
                this.hide();
        });
    }
    subscribePicks() {
        // use Web3DEventName.PickMultiClick i.e. if you need to react to both, single and double click (triple?)
        this.viewer.addEventListener("pick" /* Web3DEventName.Pick */, e => this.onPick(e));
    }
    initContent(eventDetail) {
        this.element.textContent = eventDetail.modelId + " : " + eventDetail.id;
    }
    show(eventDetail, element) {
        element.style.display = "flex";
        element.style.left = (eventDetail.screenPosition.x - element.clientWidth / 2) + "px";
        element.style.top = (eventDetail.screenPosition.y - element.clientHeight - 50) + "px";
        // prevent deselection when user clicks elsewhere to close context menu
        this.switchSelectionTool(false);
    }
    isShown() {
        return this.element.style.display !== "none";
    }
    hide() {
        if (this.isShown()) {
            this.element.style.display = "none";
            this.switchSelectionTool(true);
        }
    }
    switchSelectionTool(enabled) {
        setTimeout(() => (this.selectionTool.enabled = enabled), 0);
    }
    onPick(e) {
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
//# sourceMappingURL=ContextMenu.js.map