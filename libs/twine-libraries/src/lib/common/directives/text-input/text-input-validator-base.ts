import { ElementRef, Renderer2 } from "@angular/core";
import { TextInputBase } from "./text-input-base";

/**
 * A base class that provides common validation logic for test input elements.
 */
export abstract class TextInputValidatorBase extends TextInputBase {

  /**
   * The attribute that is set when there is an error.
   */
  // TODO: This should probably exist in some sort of constants file.
  static readonly ErrorAttribute = "data-error-message";

  constructor(
    private _renderer: Renderer2,
    hostElement: ElementRef) {
    super(hostElement);
  }

  /**
   * The function that does the validation of an input string.
   */
  protected _validator: (value: string) => string | undefined;

  /**
   * Executes validation of the current input value.
   */
  protected validate(): boolean {
    if (!this._validator) {
      this.clearError();
      return true;
    }

    var result = this._validator(this._hostElement.value);
    if (!result) {
      this.clearError();
      return true;
    }

    this._renderer.setAttribute(
      this._hostElement,
      TextInputValidatorBase.ErrorAttribute,
      result);
      
    return false;
  }

  /**
   * Clears any errors from the host element.
   */
  protected clearError(): void {
    this._renderer.removeAttribute(
      this._hostElement,
      TextInputValidatorBase.ErrorAttribute
    );
  }
}