import { Directive, ElementRef, Input, OnChanges } from '@angular/core';

@Directive({
  selector: '[mepWorkBreakdownCategoryColor]',
  standalone: false
})
export class WorkBreakdownCategoryColorDirective implements OnChanges {
  @Input('workBreakdownTrees') workBreakdownTrees: any;
  @Input('selectedBreakdown') selectedBreakdown: any;

  constructor(private elRef: ElementRef) { }

  ngOnChanges() {
    const workBreakdownTree = this.workBreakdownTrees.find(
      (tree) => tree.name === this.selectedBreakdown
    );
    const breakdownColor = workBreakdownTree?.color;
    this.elRef.nativeElement.style.backgroundColor = breakdownColor;
  }
}
