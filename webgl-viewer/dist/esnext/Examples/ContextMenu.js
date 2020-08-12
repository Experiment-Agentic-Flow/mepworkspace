import { SelectionTool } from "../Viewer/Tools/SelectionTool";
export class ContextMenu {
    constructor(element, viewer) {
        this.element = element;
        this.viewer = viewer;
        this.viewer.addEventListener("pick" /* Pick */, e => this.onPick(e));
        this.viewer.addEventListener("navigationstart" /* NavigationStart */, () => this.hide());
        this.viewer.addEventListener("dragstart" /* DragStart */, () => this.hide());
    }
    initContent(eventDetail) {
        this.element.textContent = eventDetail.modelId + " : " + eventDetail.id;
    }
    show(eventDetail, element) {
        element.style.display = "flex";
        element.style.left = (eventDetail.screenPosition.x - element.clientWidth / 2) + "px";
        element.style.top = (eventDetail.screenPosition.y - element.clientHeight - 50) + "px";
        // prevent deselection when user clicks elsewhere to close context menu
        this.viewer.tools.get(SelectionTool).mouseButton = -1;
        this.viewer.tools.get(SelectionTool).touchCount = -1;
    }
    isShown() {
        return this.element.style.display !== "none";
    }
    hide() {
        this.element.style.display = "none";
        this.viewer.tools.get(SelectionTool).mouseButton = 0 /* left */;
        this.viewer.tools.get(SelectionTool).touchCount = 1;
    }
    onPick(e) {
        if (e.detail.modelId && !this.isShown()) {
            this.initContent(e.detail);
            this.show(e.detail, this.element);
        }
        else
            this.hide();
    }
}
//# sourceMappingURL=ContextMenu.js.map