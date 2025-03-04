import { Input, Output, EventEmitter, Directive } from "@angular/core";
import { KeyboardEventKey } from '../common/keyboard';

@Directive({
  standalone: false
})
// tslint:disable-next-line: directive-class-suffix
export class BaseButton {
    // Optional
    @Input() id: string;

    // tslint:disable-next-line: no-output-on-prefix
    @Output() onButton = new EventEmitter();

    buttonClicked() {
        this.onButton.emit();
    }

    onKeyUp(event: KeyboardEvent) {
        if (event.key ===  KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
            this.buttonClicked();
        }
    }

    //Preventing button default click while keypress(Enter, Space). This will take care by OnKeyUp event.
    //Because of this MEPTW-1089 bug fixed.
    onKeyPress(event: KeyboardEvent) {
        if (event.key ===  KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
            event.stopPropagation();
            event.preventDefault();
        }
    }
}
