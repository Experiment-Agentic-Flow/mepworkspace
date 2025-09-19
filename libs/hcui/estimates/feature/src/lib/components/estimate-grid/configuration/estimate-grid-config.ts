import { Injectable } from '@angular/core';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { MEPColumnOptions, MEPGridOptions, createGridOptions, createToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({
  providedIn: 'root',
})
export class EstimateGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: EstimateGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
  }

  private getGridColumns() {
    const columnName = this.columnDefinitions.name;
    this.allowReorderingResizingAndSorting(columnName);

    const columnEstimateId = this.columnDefinitions.estimateId;
    this.allowReorderingResizingAndSorting(columnEstimateId);

    const columnStatus = this.columnDefinitions.status;
    this.allowReorderingResizingAndSorting(columnStatus);

    const columnSubmitByDate = this.columnDefinitions.submitByDate;
    this.allowReorderingResizingAndSorting(columnSubmitByDate);

    const columnIndustry = this.columnDefinitions.industry;
    this.allowReorderingResizingAndSorting(columnIndustry);

    const columnCreatedDate = this.columnDefinitions.createdDate;
    this.allowReorderingResizingAndSorting(columnCreatedDate);

    const columnCreatedBy = this.columnDefinitions.createdBy;
    this.allowReorderingResizingAndSorting(columnCreatedBy);

    const columnLastOpenedDate = this.columnDefinitions.lastOpenedDate;
    this.allowReorderingResizingAndSorting(columnLastOpenedDate);

    return [
      columnName,
      columnEstimateId,
      columnStatus,
      columnSubmitByDate,
      columnIndustry,
      columnCreatedDate,
      columnCreatedBy,
      columnLastOpenedDate,
    ];
  }

  private allowReorderingResizingAndSorting(column: MEPColumnOptions) {
      column.allowReordering = true;
      column.allowResizing = true;
      column.allowSorting = true;
    }
}
