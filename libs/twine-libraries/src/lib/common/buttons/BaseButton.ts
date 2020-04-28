import { Input, Output, EventEmitter } from "@angular/core";
import { Key } from "@grapecity/wijmo";

export class BaseButton {
    // Optional
    @Input() id: string;

    @Output() onButton = new EventEmitter();

    buttonClicked() {
        this.onButton.emit();
    }

    onKeyUp(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.buttonClicked();
        }
    }

    //Preventing button default click while keypress(Enter, Space). This will take care by OnKeyUp event.
    //Because of this MEPTW-1089 bug fixed.
    onKeyPress(event) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            event.stopPropagation();
            event.preventDefault();
        }
    }
}
