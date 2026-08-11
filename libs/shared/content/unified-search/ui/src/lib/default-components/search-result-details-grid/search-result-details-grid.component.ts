import { Component, Input, input, OnInit, SimpleChanges, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { cloneDeep } from 'lodash';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@Component({
  selector: 'mep-search-result-details-grid',
  templateUrl: './search-result-details-grid.component.html',
  styleUrl: './search-result-details-grid.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [SharedUserInterfaceMepGridModule, SharedUserInterfaceMepSpinnerModule],
})
export class SearchResultDetailsGridComponent implements OnInit {
  @ViewChild(MEPGridComponent, { static: true }) detailsGrid: MEPGridComponent;
  @Input() details: { id: any }[] = [];
  @Input() detailsSpinnerVisible: boolean = false;
  detailsGridOptions = input<MEPGridOptions>();
  gridOptions: MEPGridOptions;
  spinnerVisible: boolean = false;

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['details'] && this.detailsGrid.dxGrid) {
      this.detailsGrid.dxGrid.instance.option('dataSource', this.ensureUniqueIds(this.details));
      this.spinnerVisible = false;
    }
  }

  ngOnInit(): void {
    this.spinnerVisible = this.detailsSpinnerVisible;
    this.gridOptions = this.createGridOptions(this.detailsGridOptions());
    this.gridOptions.dataSource = this.ensureUniqueIds(this.details);
  }

  /**
   * Ensures that each item in the data array has a unique 'id' property.
   * Throws an error if any item is missing the 'id' property or if there are duplicate 'id' values.
   *
   * This is critical for the grid component to function correctly and avoid issues with change detection
   * as internally the grid will cause continious CD cycles to occur if duplicate rows are present.
   * By duplicate row we mean rows which share all identical properties.
   */
  private ensureUniqueIds(data: { id: any }[]): { id: any }[] {
    if (!data || data.length === 0) {
      return data;
    }

    // Check for missing IDs
    data.forEach((item) => {
      // Check for missing Ids
      if (!item.id) {
        throw new Error(`[SearchResultDetailsGrid] item(s) missing required 'id' property.`);
      }

      // Check for duplicated IDs
      const ids = data.map((item) => item.id);
      const uniqueIds = new Set(ids);
      if (uniqueIds.size !== ids.length) {
        throw new Error(`[SearchResultDetailsGrid] Duplicate id(s) detected`);
      }
    });

    return data;
  }

  private createGridOptions(defaultOptions: MEPGridOptions): MEPGridOptions {
    var options = cloneDeep(defaultOptions);
    options.keyExpr = 'id';
    options.editing.mode = 'cell';
    options.scrolling.showScrollbar = 'onHover';
    options.scrolling.rowRenderingMode = 'virtual';
    options.scrolling.mode = 'virtual';
    options.paging.pageSize = 100;
    options.allowColumnReordering = true;

    return options;
  }
}
