import {
  Directive,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
  Renderer2
} from "@angular/core";
import { TextInputValidatorBase } from "./text-input-validator-base";

/**
 * Adds a validator to an input control of type text that validates on change.
 */
@Directive({
  // tslint:disable-next-line: directive-selector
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

  @Output() validChange = new EventEmitter<string>();

  @HostListener("change") onChange() {
    if(this.validate())
      this.validChange.emit(this._hostElement.value);
  }
}
