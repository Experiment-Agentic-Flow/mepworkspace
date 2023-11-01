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
import { ColumnNames } from '../../../assets/default-data/grid-column-names';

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
    const allColumns = Object.values(ColumnNames);
    let columnDefinitionsForAllColumns: MEPColumnOptions[] = allColumns.map((column) => {
      return this.getDefaultColumnDefinitionsForColumn(column);
    });
    return [this.columnDefinitions.itemDescription, this.columnDefinitions.itemType, ...columnDefinitionsForAllColumns];
  }

  getDefaultColumnDefinitionsForColumn(column: string) {
    return this.columnDefinitions.getDefaultColumnDefinitions(column, column);
  }

  // getValues(itemType: string) {
  //   switch (itemType) {
  //     case QuantityTakeoffItemType.other:
  //       return this.other;
  //     case QuantityTakeoffItemType.beam:
  //       return this.beam;
  //     case QuantityTakeoffItemType.column:
  //       return this.column;
  //     case QuantityTakeoffItemType.curtainWall:
  //       return this.curtainWall;
  //     case QuantityTakeoffItemType.door:
  //       return this.door;
  //     case QuantityTakeoffItemType.objectType:
  //       return this.object;
  //     case QuantityTakeoffItemType.opening:
  //       return this.opening;
  //     case QuantityTakeoffItemType.railing:
  //       return this.railing;
  //     case QuantityTakeoffItemType.rebar:
  //       return this.rebar;
  //     case QuantityTakeoffItemType.roof:
  //       return this.roof;
  //     case QuantityTakeoffItemType.room:
  //       return this.room;
  //     case QuantityTakeoffItemType.slab:
  //       return this.slab;
  //     case QuantityTakeoffItemType.stair:
  //       return this.stair;
  //     case QuantityTakeoffItemType.surface:
  //       return this.surface;
  //     case QuantityTakeoffItemType.wall:
  //       return this.wall;
  //     case QuantityTakeoffItemType.window:
  //       return this.window;
  //   }
  // }
}



export enum ValidEditOperations {
  grouping = 'groupIndex',
  sorting = 'sortOrder',
  filtering = 'filterValue',
  orderChange = 'visibleIndex',
  resizing = 'width',
}
