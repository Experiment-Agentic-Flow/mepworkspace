import { Component, Input } from "@angular/core"
import { TextButton } from "../text-button/text-button";

// Secondary button based on https://sites.google.com/trimble.com/twine-styleguide/components/buttons
@Component({
    // tslint:disable-next-line: component-selector
    selector: "secondary-button",
    templateUrl: "./secondary-button.component.html",
    styleUrls: [
        "./../text-button/text-button.css",
        "./secondary-button.component.css"
    ]
})
export class SecondaryButtonComponent extends TextButton {
    @Input() lightGreyBgColor = false;
    @Input() darkGreyBgColor = false;
}
