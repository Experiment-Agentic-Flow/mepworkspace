import { Directive, ElementRef, HostListener } from "@angular/core";
import { ClickOnKeysDirective } from "./click-on-keys.directive";

/**
 * Executes a click event on the target when the Enter or Space key is pressed.
 */
@Directive({
    selector: "[click-on-enter-or-space]"
})
export class ClickOnEnterOrSpaceDirective extends ClickOnKeysDirective {

    constructor(hostElement: ElementRef) {
        super(hostElement);
        this.keys = "Enter, ";
    }
}
