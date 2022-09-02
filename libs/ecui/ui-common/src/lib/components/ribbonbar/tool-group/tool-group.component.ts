import { Component, Input } from "@angular/core";
import { MenuGroup } from "../ribbon-commands";

@Component({
    // tslint:disable-next-line: component-selector
    selector: "tool-group",
    templateUrl: "./tool-group.component.html",
    styleUrls: []
})
export class ToolGroupComponent {
    @Input() group: MenuGroup;
}
