import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { MEPGridComponent } from '../mep-grid/mep-grid.component';
import { createGridOptions, MEPGridOptions } from '../mep-grid/options/grid-options';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';

@Component({
  selector: 'mep-assembly-details',
  templateUrl: './assembly-details.component.html',
  styleUrls: ['./assembly-details.component.scss'],
})
export class AssemblyDetailsComponent implements OnInit {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;

  @Input() assemblyItems: ContentItem[];

  constructor(private columnDefinitions: AssemblyItemsGridDefinition) {}

  ngOnInit(): void {
    this.gridOptions = createGridOptions({
      columns: this.getGridColumns(),
    });
    this.gridOptions.dataSource = this.assemblyItems;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
  }

  private getGridColumns() {
    return [this.columnDefinitions.itemDescription, this.columnDefinitions.quantity, this.columnDefinitions.total];
  }
}
