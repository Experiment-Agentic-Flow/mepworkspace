import {Directive, Output, EventEmitter, OnInit, HostListener, ElementRef} from '@angular/core';

/**
 * A directive that raises an event when an entire branch of the DOM
 * tree loses focus.
 *
 * A branch includes the element the directive is applied
 * to and all of its children.
 */
@Directive({
  // tslint:disable-next-line: directive-selector
  selector: '[blurbranch]'
})
export class BlurBranchDirective {

  constructor(private _host: ElementRef) {  }

  @Output('blurbranch') blurbranchEvent: EventEmitter<any> = new EventEmitter();

  @HostListener('focusout', ['$event']) onFocusOut(e: FocusEvent) {

    if(this._host.nativeElement.contains(e.relatedTarget))
      return;

    this.blurbranchEvent.emit()
  }
}
