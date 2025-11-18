import { Component, Input } from "@angular/core"
import { Router } from "@angular/router"
import { TextButton } from "../text-button/text-button";
import { KeyboardEventKey } from "../../common/keyboard";
import { NgClass, NgIf } from "@angular/common";

// Primary button based on https://sites.google.com/trimble.com/twine-styleguide/components/buttons
// BsDropdownComponent depends on it
@Component({
    selector: "primary-button",
    templateUrl: "./primary-button.component.html",
    styleUrls: [
        "./../text-button/text-button.css",
        "./primary-button.component.css"
    ],
    imports: [NgClass, NgIf]
})
export class PrimaryButtonComponent extends TextButton {
    // Optional
    @Input() title = "";
    @Input() dataTestField = "";
    
    // E.g. wizard-button-right-arrow.svg
    @Input() svgIcon: string;
    // E.g. +
    @Input() charIcon: string;
    // Put icon on right or left
    @Input() rightIcon = true;

    @Input() icon: string;

    // onButton won't fire if routerLink is set
    @Input() routerLink: string;
    @Input() isColorChanged = false;
    // Padding left/right
    @Input() padding = '1.5em';

    constructor(private router: Router) {
        super();
    }

    buttonClicked(event: Event) {
        if (this.routerLink)
            this.router.navigate([this.routerLink]);
        else
            super.buttonClicked(event);
    }
    onKeyUp(event: KeyboardEvent) {
       if(event.key === KeyboardEventKey.Enter)
          this.buttonClicked(event)
    }
}
