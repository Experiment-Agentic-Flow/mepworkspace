import { Component, Input } from "@angular/core";
import { MenuGroup } from "./RibbonCommands"

// tool-group or ribbon-group?
@Component({
    selector: "tool-group",
    templateUrl: "./ToolGroupComponent.html",
    styleUrls: [
        //"../../../../common/styles/menu.css"
    ]
})
export class ToolGroupComponent {
    @Input() group: MenuGroup;
}