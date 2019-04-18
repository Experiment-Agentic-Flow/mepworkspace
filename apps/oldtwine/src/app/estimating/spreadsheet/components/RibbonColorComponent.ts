import { Component, Input } from "@angular/core";
import { RibbonColorPickerCommand } from "./RibbonCommands"

@Component({
    selector: "ribbon-dropdown",
    templateUrl: "./RibbonColorComponent.html",
    styleUrls: [
        "../../../../common/styles/menu.css"
    ]
})
export class RibbonColorPickerComponent {
    @Input()
    command: RibbonColorPickerCommand;
}