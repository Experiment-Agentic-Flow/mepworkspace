import { Directive, ElementRef, HostListener } from "@angular/core";
import { ClickOnKeysDirective } from "./click-on-keys.directive";

/**
 * A directive that enables a key down event, with the Enter key, to fire the click event.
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
