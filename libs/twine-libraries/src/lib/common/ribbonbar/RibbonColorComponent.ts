import { Component, Input } from "@angular/core";
import { RibbonColorPickerCommand } from "./RibbonCommands"

@Component({
    selector: "ribbon-dropdown",
    templateUrl: "./RibbonColorComponent.html",
    styleUrls: [
        "./ribbon.css"
    ]
})
export class RibbonColorPickerComponent {
    @Input()
    command: RibbonColorPickerCommand;
}