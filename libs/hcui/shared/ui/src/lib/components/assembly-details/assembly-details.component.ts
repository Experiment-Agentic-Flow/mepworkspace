import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { AssemblyLineItem, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { createGridOptions, MEPGridOptions } from '../mep-grid/options/grid-options';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';

@Component({
  selector: 'mep-assembly-details',
  templateUrl: './assembly-details.component.html',
  styleUrls: ['./assembly-details.component.scss'],
})
export class AssemblyDetailsComponent implements OnInit, OnChanges {
  @Input() assemblyItems: AssemblyLineItem[];
  gridOptions: MEPGridOptions;

  constructor(private columnDefinitions: AssemblyItemsGridDefinition) {
    this.gridOptions = createGridOptions({
      columns: this.getGridColumns(),
      keyExpr: 'itemId'
    });

    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText = 'No assembly items found';
  }

  ngOnInit(): void {
    this.gridOptions.dataSource = this.assemblyItems;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.assemblyItems) {
      this.gridOptions.dataSource = changes.assemblyItems.currentValue;
    }
  }

  private getGridColumns() {
    return [this.columnDefinitions.itemDescription, this.columnDefinitions.quantity, this.columnDefinitions.total];
  }
}
