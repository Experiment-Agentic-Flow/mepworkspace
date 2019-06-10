import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  Renderer2
} from "@angular/core";
import { TextInputValidatorBase } from "./text-input-validator-base";

/**
 * Adds a validator to an input control of type text that validates on change.
 */
@Directive({
  selector: "[text-input-on-change-validator]",
  exportAs: "text-input-on-change-validator"
})
export class TextInputOnChangeValidatorDirective extends TextInputValidatorBase {

  constructor(
    renderer: Renderer2,
    hostElement: ElementRef) {
    super(renderer, hostElement);
  }

  /**
   * The function that does the validation.  
   * @returns A string representing the error or undefined if there are no errors.
   */
  @Input("text-input-on-change-validator")
  set validator(value: (value: string) => string | undefined) {
    this._validator = value;
  }

  @HostListener("change") onChange() {
    this.validate();
  }
}
