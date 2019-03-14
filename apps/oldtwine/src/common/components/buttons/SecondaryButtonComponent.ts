import { Component, Input, Output, EventEmitter } from "@angular/core"
import { LocalizationManager } from "../../../common/localization/LocalizationManager"
import { TextButton } from "./TextButton"

// Secondary button based on https://sites.google.com/trimble.com/twine-styleguide/components/buttons
@Component({
    selector: "secondary-button",
    templateUrl: "./SecondaryButtonComponent.html",
    styleUrls: [
        "./TextButton.css",
        "./SecondaryButtonComponent.css"
    ]
})
export class SecondaryButtonComponent extends TextButton {
    @Input() isButtonMedium: boolean = false;

    ngOnInit() {
        if (!this.text) {
            // Default button text
            this.text = LocalizationManager.getElementText("Generic_Cancel");
        }
    }
}
