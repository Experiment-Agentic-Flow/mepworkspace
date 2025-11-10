import { Directive, ElementRef, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';

@Directive({
  selector: '[mepGridColumnWidth]',
})
export class GridColumnWidthDirective implements OnInit {
  @Output() columnWidthDetected = new EventEmitter<number>();

  constructor(private elementRef: ElementRef) {}

  ngOnInit() {
    this.detectColumnWidth();
  }

  private detectColumnWidth() {
    const element = this.elementRef.nativeElement;
    const tdCell = element.closest('td');

    if (tdCell) {
      const width = tdCell.getBoundingClientRect().width;
      console.log('Column width detected:', width, 'for element:', element);
      this.columnWidthDetected.emit(width);
    } else {
      console.warn('No TD cell found for column width detection');
    }
  }
}
