// Experiment
import { Directive, HostListener, Output, EventEmitter } from '@angular/core'

// Directive to listen input focus/blue events for text-input1 (which handles keyboard events)
@Directive({
    selector: '[inputRef]'
})
export class InputRefDirective {
    @Output() focused = new EventEmitter();
    focus = false;

    @HostListener("focus")
    onFocus() {
        this.focus = true;
        this.focused.emit();
    }

    @HostListener("blur")
    onBlur() {
        this.focus = false;
    }
}
