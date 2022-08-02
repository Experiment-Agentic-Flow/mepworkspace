import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  Renderer2
} from "@angular/core";
import { TextInputValidatorBase } from "./text-input-validator-base";

/**
 * Adds a validator to an input control of type text that validates on input.
 */
@Directive({
  // tslint:disable-next-line: directive-selector
  selector: "[text-input-on-input-validator]",
  exportAs: "text-input-on-input-validator"
})
export class TextInputOnInputValidatorDirective extends  TextInputValidatorBase {

  constructor(
    renderer: Renderer2,
    hostElement: ElementRef) {
      super(renderer, hostElement);
  }

  /**
   * The function that does the validation.
   * @returns A string representing the error or undefined if there are no errors.
   */
  @Input("text-input-on-input-validator")
  set validator(value: (value: string) => string | undefined) {
    this._validator = value;
  }

  @HostListener("input") onInput() {
    this.validate();
  }
}
