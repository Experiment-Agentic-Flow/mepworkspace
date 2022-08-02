import { Directive, ElementRef, HostListener } from "@angular/core";

@Directive({
  // tslint:disable-next-line: directive-selector
  selector: "[keep-focus-on-error]"
})
export class KeepFocusOnErrorDirective {
  constructor(private _hostElement: ElementRef) { }

  static readonly ErrorAttribute = "data-error-message";

  // TODO: Should this be used?  Is blur enough?
  @HostListener("focusout") onFocusOut(): void {
    this.handleLeave();
  }

  @HostListener("blur") onBlur(): void {
    this.handleLeave();
  }

  private get hasError(): boolean {
    return this._hostElement.nativeElement.hasAttribute(
      KeepFocusOnErrorDirective.ErrorAttribute
    );
  }

  private handleLeave(): void {
    if (this.hasError) {
      const element = this._hostElement.nativeElement;

      if (element) {
        element.focus();
      }
    }
  }
}
