import { Injectable } from '@angular/core';
import {
  MEPColumnOptions,
  MEPGridOptions,
  createGridOptions,
  createToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { map, take } from 'rxjs/operators';
import { QuantityNames } from '../../../assets/default-data/quantity-names';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridConfig {
  options: MEPGridOptions;

  validEditOperations = [
    ValidEditOperations.filtering,
    ValidEditOperations.grouping,
    ValidEditOperations.orderChange,
    ValidEditOperations.resizing,
    ValidEditOperations.sorting,
  ];

  constructor(private columnDefinitions: TakeoffItemGridColumnDefinition, private stateService: StateService) {
    const gridColumns = this.getGridColumns();
    this.options = createGridOptions({
      columns: gridColumns,
      toolbarOptions: createToolbarOptions(),
    });

    this.stateService.userId$
      .pipe(
        take(1),
        map((userId) => `takeoff-manager-grid-user-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.options.stateStoring.storageKey = gridStorageKey));
  }

  private getGridColumns() {
    const allColumns = Object.values(QuantityNames);
    let columnDefinitionsForAllColumns: MEPColumnOptions[] = allColumns.map((column) => {
      return this.getDefaultColumnDefinitionsForColumn(column);
    });
    return [this.columnDefinitions.itemDescription, this.columnDefinitions.itemType,this.columnDefinitions.documentName, ...columnDefinitionsForAllColumns];
  }

  getDefaultColumnDefinitionsForColumn(column: string) {
    return this.columnDefinitions.getDefaultColumnDefinitions(column, column);
  }

}

export enum ValidEditOperations {
  grouping = 'groupIndex',
  sorting = 'sortOrder',
  filtering = 'filterValue',
  orderChange = 'visibleIndex',
  resizing = 'width',
}
