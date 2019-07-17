import { Component, Input } from "@angular/core";
import { MenuGroup } from "./RibbonCommands"

@Component({
    selector: "tool-group",
    templateUrl: "./ToolGroupComponent.html",
    styleUrls: []
})
export class ToolGroupComponent {
    @Input() group: MenuGroup;
}