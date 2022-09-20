// import { Directive, ElementRef, Input, OnChanges } from '@angular/core';
// @Directive({
//   selector: '[mepNodeName]',
// })
// export class NodeNameDirective implements OnChanges {
//   @Input('workBreakdownTrees') workBreakdownTrees: any;
//   @Input('selectedBreakdown') selectedBreakdown: any;

//   constructor(private elRef: ElementRef) {}
//   ngOnChanges() {
//    // console.log('workBreakdownTrees', this.workBreakdownTrees);
//    // console.log('selectedBreakdown', this.selectedBreakdown);
//     this.elRef.nativeElement.style.backgroundColor = this.workBreakdownTrees.find(
//       (tree) => tree.name === this.selectedBreakdown
//     )?.color;
//    // console.log('color', this.elRef.nativeElement.style.backgroundColor);
//   }
// }

import { Pipe, PipeTransform } from '@angular/core';
import { map, take } from 'rxjs/operators';
import { WbsAuditTrailExtendedCellTemplateComponent } from './wbs-audit-trail-extended-cell-template.component';

@Pipe({
    name: 'nodeName'
})
export class NodeNamePipe implements PipeTransform {
    // priceItemComponent: PricedItemsComponent;
    constructor() {}
    transform(e: any, cell: any): any {
      const dataFieldName = cell.column.dataField;
      return cell.data[dataFieldName];
      }
}
