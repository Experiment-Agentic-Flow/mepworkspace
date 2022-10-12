import { Directive, ElementRef, Input, OnChanges } from '@angular/core';

@Directive({
  selector: '[mepWorkBreakdownCategoryColor]',
})
export class WorkBreakdownCategoryColorDirective implements OnChanges {
  @Input('workBreakdownTrees') workBreakdownTrees: any;
  @Input('selectedBreakdown') selectedBreakdown: any;

  constructor(private elRef: ElementRef) {}

  ngOnChanges() {
    this.elRef.nativeElement.style.backgroundColor = this.workBreakdownTrees.find(
      (tree) => tree.name === this.selectedBreakdown
    ).color;
  }
}
