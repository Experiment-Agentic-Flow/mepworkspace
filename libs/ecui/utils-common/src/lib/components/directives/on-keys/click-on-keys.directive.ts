import { Directive, ElementRef, HostListener, Input } from "@angular/core";
import { KeyCombination } from "./KeyCombination";

/**
 * Executes a click event on the target when a specified combination of keys are pressed.
 */
@Directive({
    // tslint:disable-next-line: directive-selector
    selector: "[click-on-keys]"
})
export class ClickOnKeysDirective {
    private _keys: KeyCombination[];
    /**
     * The list of keys that, when pressed, should fire a click event.
     * The keys should be separated by a comma(,).
     *
     * Example:  click-on-keys="Enter, "
     * The above will fire a click when Enter or space is pressed.
     *
     * Example:  click-on-keys="Control+Enter"
     * The above will fire a click when Control and Enter are pressed together.
     */
    @Input("click-on-keys")
    set keys(value: string) {
        this._keys = KeyCombination.parse(value);
    }

    constructor(private _hostElement: ElementRef) { }

    @HostListener("keydown", ["$event"])
    onKeyDown(event: KeyboardEvent) {
        for (let i = 0; i < this._keys.length; i++) {
            if (this._keys[i].isMatch(event)) {
                //console.log("click-on-keys", this._hostElement.nativeElement.id, this._keys[i]);
                this._hostElement.nativeElement.click();
                return;
            }
        }
    }
}

