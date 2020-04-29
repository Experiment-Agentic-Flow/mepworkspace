import {Directive, ElementRef, Input, OnChanges, SimpleChanges} from '@angular/core';

@Directive({
  selector: '[hcworkspaceScrollIntoView]'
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
