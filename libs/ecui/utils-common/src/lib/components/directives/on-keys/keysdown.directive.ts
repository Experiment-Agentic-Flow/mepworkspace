import { Directive, ElementRef, HostListener, Input, Output, EventEmitter } from "@angular/core";
import { KeyCombination } from "./KeyCombination";

/**
 * Emits an (keysdown) event on the target when a specified combination of keys are pressed.
 *
 * @example
 * ``` xml
 * <div [keysdown]="'Enter'" (keysdown)="onEnterDown()"></div>
 * ```
 */
@Directive({
    // tslint:disable-next-line: directive-selector
    selector: "[keysdown]"
})
export class KeysDownDirective {

    constructor(private _hostElement: ElementRef) { }

    private _keys: KeyCombination[];
    /**
     * The list of keys that, when pressed, should fire a click event.
     * The keys should be separated by a comma(,).
     *
     * Example:  [keysdown]="'Enter, '"
     * The above will fire a click when Enter or space is pressed.
     *
     * Example:  [keysdown]="'Control+Enter'"
     * The above will fire a click when Control and Enter are pressed together.
     */
    @Input("keysdown")
    set keys(value: string) {
        this._keys = KeyCombination.parse(value);
    }

    @Output("keysdown") keysDown = new EventEmitter();

    @HostListener("keydown", ["$event"])
    onKeyDown(event: KeyboardEvent) {
        for (let i = 0; i < this._keys.length; i++) {
            if (this._keys[i].isMatch(event)) {
                //console.log("keysdown", this._hostElement.nativeElement.id, this._keys[i]);
                this.keysDown.emit();
                return;
            }
        }
    }
}
