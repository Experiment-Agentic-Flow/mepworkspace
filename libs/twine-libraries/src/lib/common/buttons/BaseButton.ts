import { Input, Output, EventEmitter } from "@angular/core";
import { Key } from "wijmo/wijmo";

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
}
