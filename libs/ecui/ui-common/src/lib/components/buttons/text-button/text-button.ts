import { Input, Directive } from "@angular/core"
import { BaseButton } from "../base-button";

@Directive({
  standalone: false
})
// tslint:disable-next-line: directive-class-suffix
export class TextButton extends BaseButton {
    // Required
    @Input() text: string;

    // Optional
    @Input() disabled: boolean;
    @Input() borderRadius: string;
    @Input() isButtonMedium = false;

    // Since primary and secondary buttons have certain size, these allow caller to overwrite the size, which can't be done using class on buttons.
    @Input() width: string;
    @Input() height: string;
}
