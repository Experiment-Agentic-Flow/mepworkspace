import { Directive, ElementRef, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';

@Directive({
  selector: '[mepGridColumnWidth]',
  standalone: true,
})
export class GridColumnWidthDirective implements OnInit, OnDestroy {
  @Output() columnWidthDetected = new EventEmitter<number>();

  constructor(private elementRef: ElementRef) {}

  private resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      this.columnWidthDetected.emit(entry.contentRect.width);
    }
  });

  ngOnInit() {
    const tdCell = this.elementRef.nativeElement.closest('td');
    if (tdCell) {
      this.resizeObserver.observe(tdCell);
    } else {
      console.warn('No TD cell found for column width detection');
    }
  }

  ngOnDestroy() {
    this.resizeObserver.disconnect();
  }
}
