import { Directive, ElementRef, HostListener } from "@angular/core";
import { ClickOnKeysDirective } from "./click-on-keys.directive";

/**
 * Executes a click event on the target when the Enter key is pressed.
 */
@Directive({
    selector: "[click-on-enter]"
})
export class ClickOnEnterDirective extends ClickOnKeysDirective {

    constructor(hostElement: ElementRef) {
        super(hostElement);
        this.keys = "Enter";
    }
}
