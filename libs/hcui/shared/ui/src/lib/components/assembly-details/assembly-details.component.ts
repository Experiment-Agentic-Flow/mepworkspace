import { Component, Input, OnInit, OnChanges, SimpleChanges, ChangeDetectionStrategy, ViewChild } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { MEPGridComponent } from '../mep-grid/mep-grid.component';
import { createGridOptions, MEPGridOptions } from '../mep-grid/options/grid-options';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';

@Component({
  selector: 'mep-assembly-details',
  templateUrl: './assembly-details.component.html',
  styleUrls: ['./assembly-details.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssemblyDetailsComponent implements OnInit, OnChanges {
  @Input() assemblyItems: EstimateLineItem[];
  @Input() assemblyQuantity: number;
  gridOptions: MEPGridOptions;

  constructor(private columnDefinitions: AssemblyItemsGridDefinition) {
    this.gridOptions = createGridOptions({
      columns: this.getGridColumns(),
      keyExpr: 'itemId',
    });

    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText = 'No assembly items found';

    this.gridOptions.columns.find((column) => {
      return column.dataField === this.columnDefinitions.total.dataField;
    }).calculateCellValue = (data) => {
      return data.quantity * (data.assemblyQuantity || 0);
    };
  }

  ngOnInit() {}

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes) return;

    if (changes.assemblyItems) {
      this.gridOptions.dataSource = changes.assemblyItems.currentValue;
    } else if (changes.assemblyQuantity && this.gridOptions.dataSource) {
      this.gridOptions.dataSource = (<any[]>this.gridOptions.dataSource).map((row) => ({
        ...row,
        assemblyQuantity: changes.assemblyQuantity.currentValue,
      }));
    }
  }

  private getGridColumns() {
    return [this.columnDefinitions.itemDescription, this.columnDefinitions.quantity, this.columnDefinitions.total];
  }
}
