import {Directive, ElementRef, Input, OnChanges, SimpleChanges} from '@angular/core';

@Directive({
  selector: '[mepScrollIntoView]',
  standalone: false
})
export class ScrollIntoViewDirective implements OnChanges {
  @Input() isActive: boolean;

  constructor(private element: ElementRef) { }

  public ngOnChanges(changes: SimpleChanges): void {
    if (this.isActive) {
      this.element.nativeElement.scrollIntoView();
    }
  }
}
