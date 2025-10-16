import { Input, Output, EventEmitter, Directive } from "@angular/core";
import { KeyboardEventKey } from '../common/keyboard';

@Directive({
  standalone: false
})
export class BaseButton {
    // Optional
    @Input() id: string;

    @Output() onButton = new EventEmitter<Event>();

    buttonClicked(event: Event) {
        this.onButton.emit(event);
    }

    onKeyUp(event: KeyboardEvent) {
        if (event.key ===  KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
            this.buttonClicked(event);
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
