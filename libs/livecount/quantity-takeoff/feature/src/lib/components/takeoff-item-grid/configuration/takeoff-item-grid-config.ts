import { Injectable } from '@angular/core';
import {
  MEPColumnOptions,
  MEPGridOptions,
  createColumnOptions,
  createGridOptions,
  createToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import {
  ItemType,
  OriginType,
  OriginTypeTranslated,
  QuantityValue,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { filter, map, take, takeUntil } from 'rxjs/operators';
import { QuantityNames } from '../../../assets/default-data/quantity-names';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { QuantityTakeoffService, RequestOptions } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Subject } from 'rxjs';
import { ItemTypesQuantitiesMapping } from '../../../assets/default-data/item-types-quantities-mapping';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridConfig {
  options: MEPGridOptions;
  itemTypes: ItemType[];
  quantityTakeoffItemDetailColumns: string[];
  rowSelector: string = 'rowSelector';
  detailExpand: string = 'detailExpand';
  private unsubscribe$ = new Subject<void>();
  jobModelProperties: string[];
  columnsToShow: string[];

  validEditOperations = [
    ValidEditOperations.filtering,
    ValidEditOperations.orderChange,
    ValidEditOperations.resizing,
    ValidEditOperations.sorting,
  ];

  constructor(
    private columnDefinitions: TakeoffItemGridColumnDefinition,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private quantityTakeoffService: QuantityTakeoffService,
    private itemTypesQuantitiesMapping: ItemTypesQuantitiesMapping,
    private takeoffItemGridColumnDefinition: TakeoffItemGridColumnDefinition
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

    this.stateService.columnOptions$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((columnOptions) => columnOptions != undefined)
      )
      .subscribe((columnOptions) => {
        this.jobModelProperties = columnOptions.jobModelProperties;
        this.columnsToShow = columnOptions.visibleColumns;
      });

    this.itemTypes = this.quantityTakeoffService.getItemTypes();
    this.quantityTakeoffItemDetailColumns = [
      this.rowSelector,
      this.takeoffItemGridColumnDefinition.itemDescription.name,
      this.takeoffItemGridColumnDefinition.itemType.name,
      this.takeoffItemGridColumnDefinition.origin.name,
      this.takeoffItemGridColumnDefinition.documentName.name,
    ];
  }

  getGridColumns() {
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

  getDataSourceConfiguration(selectedEstimateId: string, parentId?: string): DataSource {
    let filter = {
      estimateId: selectedEstimateId,
    };
    if (parentId) {
      filter['parentId'] = parentId;
    }
    let requestOptions: RequestOptions = {
      filterOptions: filter,
    };

    return this.quantityTakeoffService.getDataSourceConfiguration(requestOptions);
  }

  loadItemTypeCellLookupData = (cell) => {
    switch (cell.column.dataField) {
      case this.takeoffItemGridColumnDefinition.itemType.dataField:
        return this.itemTypes;
    }
  };

  getCustomCellDisplayValue = (cell) => {
    switch (cell.column.dataField) {
      case this.takeoffItemGridColumnDefinition.itemType.dataField:
        if (!cell.value || typeof cell.value !== 'string') return '';
        return this.translocoService.translate(`quantityTakeoffFeature.itemTypes.${cell.value}`);
      case this.takeoffItemGridColumnDefinition.documentName.dataField:
        const documentNames: { id: string; name: string }[] = this.stateService.getAllDocumentNames();
        return documentNames.find((details) => details.id === cell.data.instanceId)?.name;
    }
    return cell.value;
  };

  takeoffQuantityCellLookupData = (cell) => {
    let fieldName = cell.column.name;
    let isReadOnlyCell = false;
    let showAnnotation = false;

    if (fieldName !== 'itemDescription' && fieldName !== 'itemType') {
      [isReadOnlyCell, showAnnotation] = this.getTakeoffQuantityInfo(cell);
    }

    return {
      isReadOnly: isReadOnlyCell,
      showAnnotationIcon: showAnnotation,
    };
  };

  getTakeoffQuantityInfo(cell) {
    let isReadOnlyCell = false;
    let showAnnotation = false;
    let itemType = cell.row.data.itemType;
    const columnName = cell.column.name;

    const takeoffQuantity: QuantityValue = cell.data[columnName];
    showAnnotation = takeoffQuantity && !!takeoffQuantity.annotationId;

    let isExists = this.itemTypesQuantitiesMapping[itemType]?.includes(columnName);
    isReadOnlyCell = !isExists || (isExists && showAnnotation);

    return [isReadOnlyCell, showAnnotation];
  }

  getPropertiesColumnConfiguration(columnName: string) {
    return createColumnOptions({
      dataField: columnName,
      name: columnName,
      dataType: 'string',
      visible: false,
      caption: columnName.split(',')[0], // to show only propertyName
      allowEditing: false,
      allowSorting: false,
    });
  }

  validateGridEditEvent(event: any): boolean {
    const eventName = event.fullName.includes('columns') ? event.fullName.split('.')[1] : event.fullName;
    switch (eventName) {
      case ValidEditOperations.resizing:
      case ValidEditOperations.orderChange: {
        return event.previousValue !== event.value;
      }
      case ValidEditOperations.filtering:
      case ValidEditOperations.sorting: {
        return event.value !== null || (event.value === null && event.previousValue !== null);
      }
    }
  }

  getColumnsByRowsItemType(gridItems: any[]) {
    let uniqueItemTypes = this.getUniqueItemTypes(gridItems);
    this.columnsToShow = this.loadColumnsByRowsItemType(uniqueItemTypes);
    return this.columnsToShow;
  }

  private getUniqueItemTypes(gridItems: any[]) {
    let uniqueItemTypes = [];
    if (gridItems) {
      uniqueItemTypes = [...new Set(gridItems?.map((row) => row.itemType))];
    }
    return uniqueItemTypes;
  }

  private loadColumnsByRowsItemType(uniqueItemTypes: string[]) {
    if (uniqueItemTypes) {
      let tempCol = [];
      uniqueItemTypes.forEach((itemType) => {
        let columnNames = this.itemTypesQuantitiesMapping[itemType];
        tempCol.push(...columnNames);
      });
      let result = this.removeDuplicateColumns(tempCol);
      return result;
    }
  }

  private removeDuplicateColumns(tempCol: any[]) {
    let result = [];
    Object.values(QuantityNames).forEach((col) => {
      if (tempCol.includes(col) && !result.includes(col)) {
        result.push(col);
      }
    });
    return result;
  }

  getAllApplicableColumns() {
    let model3DProperties = this.jobModelProperties ?? [];
    //All Applicable Columns based on Item type other than Row selector
    return [
      ...this.quantityTakeoffItemDetailColumns.filter((column) => column !== this.rowSelector),
      ...this.columnsToShow,
      ...model3DProperties,
    ];
  }
}

export enum ValidEditOperations {
  sorting = 'sortOrder',
  filtering = 'filterValue',
  orderChange = 'visibleIndex',
  resizing = 'width',
}
