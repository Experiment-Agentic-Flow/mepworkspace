import { Injectable } from '@angular/core';
import {
  EstimateGridColumnDefinition,
  ProjectNameCellTemplateComponent,
} from '@hcworkspace/shared/estimating/estimates/feature';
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
    columnName.allowSorting = true;

    const columnProjectName = this.columnDefinitions.projectName;
    ((columnProjectName.customCellTemplate = {
      templateName: 'projectNameCellTemplate',
      component: ProjectNameCellTemplateComponent,
    }),
      this.allowReorderingAndResizing(columnProjectName));
    columnProjectName.allowSorting = true;

    const columnStatus = this.columnDefinitions.status;
    this.allowReorderingAndResizing(columnStatus);
    columnStatus.allowSorting = true;

    const columnCreatedBy = this.columnDefinitions.createdBy;
    this.allowReorderingAndResizing(columnCreatedBy);
    columnCreatedBy.allowSorting = true;

    const columnCreatedDate = this.columnDefinitions.createdDate;
    this.allowReorderingAndResizing(columnCreatedDate);
    columnCreatedDate.allowSorting = true;
    columnCreatedDate.sortOrder = 'desc';

    const columnLastOpenedDate = this.columnDefinitions.lastOpenedDate;
    this.allowReorderingAndResizing(columnLastOpenedDate);
    columnLastOpenedDate.allowSorting = true;

    const columnSubmitByDate = this.columnDefinitions.submitByDate;
    this.allowReorderingAndResizing(columnSubmitByDate);
    columnSubmitByDate.allowSorting = true;
    return [
      columnName,
      columnProjectName,
      columnStatus,
      columnCreatedBy,
      columnCreatedDate,
      columnSubmitByDate,
      columnLastOpenedDate,
    ];
  }

  private allowReorderingAndResizing(column: MEPColumnOptions) {
    column.allowReordering = true;
    column.allowResizing = true;
  }
}
