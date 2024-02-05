import { Injectable } from '@angular/core';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import {
  MEPColumnOptions,
  MEPGridOptions,
  createGridOptions,
  createToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({
  providedIn: 'root',
})
export class AllEstimateGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: EstimateGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
  }

  private getGridColumns() {
    const columnName = this.columnDefinitions.name;
    this.allowReorderingAndResizing(columnName);
    this.allowSorting(columnName);

    const columnProjectName = this.columnDefinitions.projectName;
    this.allowReorderingAndResizing(columnProjectName);
    this.allowSorting(columnProjectName);

    const columnStatus = this.columnDefinitions.status;
    this.allowReorderingAndResizing(columnStatus);
    this.allowSorting(columnStatus);

    const columnCreatedBy = this.columnDefinitions.createdBy;
    this.allowReorderingAndResizing(columnCreatedBy);
    this.allowSorting(columnCreatedBy);

    const columnCreatedDate = this.columnDefinitions.createdDate;
    this.allowReorderingAndResizing(columnCreatedDate);
    this.allowSorting(columnCreatedDate);

    const columnSubmitByDate = this.columnDefinitions.submitByDate;
    this.allowReorderingAndResizing(columnSubmitByDate);
    this.allowSorting(columnSubmitByDate);

    return [columnName, columnProjectName, columnStatus, columnCreatedBy, columnCreatedDate, columnSubmitByDate];
  }

  private allowReorderingAndResizing(column: MEPColumnOptions) {
    column.allowReordering = true;
    column.allowResizing = true;
  }

  private allowSorting(column: MEPColumnOptions) {
    column.allowSorting = true;
    column.sortOrder = 'asc';
  }
}
