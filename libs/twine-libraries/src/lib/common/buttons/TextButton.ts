import { Input } from "@angular/core"
import { BaseButton } from "./BaseButton"

export class TextButton extends BaseButton {
    // Required
    @Input() text: string;

    // Optional
    @Input() disabled: boolean;
    @Input() borderRadius: string;
    @Input() isButtonMedium: boolean = false;

    // Since primary and secondary buttons have certain size, these allow caller to overwrite the size, which can't be done using class on buttons.
    @Input() width: string;
    @Input() height: string;
}
