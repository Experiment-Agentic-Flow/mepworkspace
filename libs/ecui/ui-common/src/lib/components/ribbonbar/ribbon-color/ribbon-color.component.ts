import { Component, Input } from "@angular/core";
import { RibbonColorPickerCommand } from "../ribbon-commands";

@Component({
    // tslint:disable-next-line: component-selector
    selector: "ribbon-dropdown",
    templateUrl: "./ribbon-color.component.html",
    styleUrls: [
        "./../ribbon.css"
    ]
})
export class RibbonColorPickerComponent {
    @Input()
    command: RibbonColorPickerCommand;
}
