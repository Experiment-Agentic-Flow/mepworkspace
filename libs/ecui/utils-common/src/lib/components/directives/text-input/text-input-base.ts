import { ElementRef } from "@angular/core";

/**
 * A base class the enforces that a directive be placed on an text input element.
 */
export abstract class TextInputBase {
      
    constructor(hostElement: ElementRef) {
  
      this._hostElement = hostElement.nativeElement as HTMLInputElement;
      if (!this._hostElement || this._hostElement.type !== "text")
        throw new Error(
          "The directive can only be applyed to input elements of type text."
        );
    }
  
    /**
     * The host element.
     */
    protected _hostElement: HTMLInputElement;
  }