import { Component, Input, Output, EventEmitter } from "@angular/core"
import { Router } from "@angular/router"
import { TextButton } from "./TextButton"
import { LocalizationManager } from "../localization/LocalizationManager"

// Primary button based on https://sites.google.com/trimble.com/twine-styleguide/components/buttons
// BsDropdownComponent depends on it
@Component({
    selector: "primary-button",
    templateUrl: "./PrimaryButtonComponent.html",
    styleUrls: [
        "./TextButton.css",
        "./PrimaryButtonComponent.css"
    ]
})
export class PrimaryButtonComponent extends TextButton {
    // Optional
    @Input() title = "";
    // E.g. wizard:dateadd
    @Input() svgIcon: string;
    // E.g. +
    @Input() charIcon: string;
    // Put icon on right or left
    @Input() rightIcon = true;
    // onButton won't fire if routerLink is set
    @Input() routerLink: string;
    @Input() isButtonMedium: boolean = false;
    @Input() isColorChanged: boolean = false;

    constructor(private router: Router) {
        super();
    }

    ngOnInit() {
        if (!this.text) {
            // Default button text
            this.text = LocalizationManager.getElementText("Generic_Add");
        }
    }

    buttonClicked() {
        if (this.routerLink)
            this.router.navigate([this.routerLink]);
        else
            super.buttonClicked();
    }
}
