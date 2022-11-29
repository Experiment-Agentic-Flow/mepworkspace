import { Directive, ElementRef, Input, OnChanges, SimpleChanges } from '@angular/core';

@Directive({
  selector: '[mepAutoFocus]',
  exportAs: 'mepAutoFocus',
})
export class AutoFocusDirective implements OnChanges {
  @Input() public autoFocus: boolean = false;

  constructor(private elementRef: ElementRef) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['autoFocus'].currentValue) {
      this.elementRef.nativeElement.focus();
    }
  }
}
