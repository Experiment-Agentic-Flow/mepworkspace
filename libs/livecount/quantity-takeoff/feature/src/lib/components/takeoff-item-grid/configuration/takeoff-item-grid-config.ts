import { Injectable } from '@angular/core';
import {
  MEPColumnOptions,
  MEPGridOptions,
  createGridOptions,
  createToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { OriginType, OriginTypeTranslated } from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { map, take } from 'rxjs/operators';
import { QuantityNames } from '../../../assets/default-data/quantity-names';
import { TranslocoService } from '@ngneat/transloco';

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

  constructor(
    private columnDefinitions: TakeoffItemGridColumnDefinition,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {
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
    this.columnDefinitions.origin.lookup = {
      dataSource: (options) => {
        return {
          store: this.getOriginValues(),
          filter: options.data ? ['Origin', '=', options.data.origin] : null,
        };
      },
      valueExpr: 'key',
      displayExpr: 'translation',
    };
  }

  private getGridColumns() {
    const allColumns = Object.values(QuantityNames);
    let columnDefinitionsForAllColumns: MEPColumnOptions[] = allColumns.map((column) => {
      return this.getDefaultColumnDefinitionsForColumn(column);
    });

    return [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.itemType,
      this.columnDefinitions.origin,
      this.columnDefinitions.documentName,
      ...columnDefinitionsForAllColumns,
    ];
  }

  getDefaultColumnDefinitionsForColumn(column: string) {
    return this.columnDefinitions.getDefaultColumnDefinitions(column, column);
  }

  getOriginValues = (): OriginTypeTranslated[] => {
    const originValues: OriginTypeTranslated[] = [
      {
        key: OriginType.manual,
        translation: this.translocoService.translate('quantityTakeoffFeature.origin.manual'),
      },
      {
        key: OriginType.model3D,
        translation: this.translocoService.translate('quantityTakeoffFeature.origin.model3D'),
      },
    ];
    return originValues;
  };
}

export enum ValidEditOperations {
  grouping = 'groupIndex',
  sorting = 'sortOrder',
  filtering = 'filterValue',
  orderChange = 'visibleIndex',
  resizing = 'width',
}
