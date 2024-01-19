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

    //const columnProjectName = this.columnDefinitions.projectName;
    const columnProjectName = this.columnDefinitions.projectId;
    this.allowReorderingAndResizing(columnProjectName);

    const columnStatus = this.columnDefinitions.status;
    this.allowReorderingAndResizing(columnStatus);

    const columnCreatedBy = this.columnDefinitions.createdBy;
    this.allowReorderingAndResizing(columnCreatedBy);

    const columnCreatedDate = this.columnDefinitions.createdDate;
    this.allowReorderingAndResizing(columnCreatedDate);

    const columnSubmitByDate = this.columnDefinitions.submitByDate;
    this.allowReorderingAndResizing(columnSubmitByDate);

    return [columnName, columnProjectName, columnStatus, columnCreatedBy, columnCreatedDate, columnSubmitByDate];
  }

  private allowReorderingAndResizing(column: MEPColumnOptions) {
    column.allowReordering = true;
    column.allowResizing = true;
  }
}
