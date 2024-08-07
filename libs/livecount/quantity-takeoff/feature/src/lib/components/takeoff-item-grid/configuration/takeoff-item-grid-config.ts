import { Injectable } from '@angular/core';
import {
  MEPColumnOptions,
  MEPGridOptions,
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
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { QuantitiesUnitTypeMapping } from '../../../assets/default-data/quantities-unit-type-mapping';
import { UnitDefinitions, UnitTypes } from '../../../assets/default-data/unit-definitions';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridConfig {
  options: MEPGridOptions;
  itemTypes: ItemType[];
  quantityTakeoffItemDetailColumns: string[];
  rowSelector: string = 'rowSelector';
  detailExpand: string = 'detailExpand';
  private unsubscribe$ = new Subject<void>();
  jobModelProperties: string[];
  columnsToShow: string[] = [];
  variesString = 'Varies';
  selectedEstimateMeasurementSystem: MeasurementSystem;

  validEditOperations = [
    ValidEditOperations.filtering,
    ValidEditOperations.orderChange,
    ValidEditOperations.resizing,
    ValidEditOperations.sorting,
  ];

  constructor(
    private takeoffItemGridColumnDefinition: TakeoffItemGridColumnDefinition,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private quantityTakeoffService: QuantityTakeoffService,
    private itemTypesQuantitiesMapping: ItemTypesQuantitiesMapping,
    private estimatesApi: EstimatesApi,
    private quantitiesUnitTypeMapping: QuantitiesUnitTypeMapping
  ) {
    this.estimatesApi.selectedEstimate$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedEstimate) => selectedEstimate != undefined && selectedEstimate.measurementSystem != undefined),
        map((selectedEstimate) => selectedEstimate.measurementSystem)
      )
      .subscribe((measurementSystem) => {
        this.selectedEstimateMeasurementSystem = measurementSystem;
        const gridColumns = this.getGridColumns();
        this.options = createGridOptions({
          columns: gridColumns,
          toolbarOptions: createToolbarOptions(),
        });
      });

    this.stateService.userId$
      .pipe(
        take(1),
        map((userId) => `takeoff-manager-grid-user-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.options.stateStoring.storageKey = gridStorageKey));
    this.takeoffItemGridColumnDefinition.origin.lookup = {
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
        this.columnsToShow = columnOptions.defaultVisibleColumns;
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
      this.takeoffItemGridColumnDefinition.itemDescription,
      this.takeoffItemGridColumnDefinition.itemType,
      this.takeoffItemGridColumnDefinition.origin,
      this.takeoffItemGridColumnDefinition.documentName,
      ...columnDefinitionsForAllColumns,
    ];
  }

  getDefaultColumnDefinitionsForColumn(column: string) {
    let unitType: UnitTypes = this.getUnitTypeForColumn(column);
    let unit: string = this.getUnitBasedOnTypeAndMeasurementSystem(unitType, this.selectedEstimateMeasurementSystem);
    let unitSuffix: string = unit ? ' (' + unit + ')' : '';

    return this.takeoffItemGridColumnDefinition.getDefaultColumnDefinitions(column, column, unitSuffix);
  }

  getUnitTypeForColumn(column: string): UnitTypes {
    if (this.quantitiesUnitTypeMapping.lengthTypeQuantities.includes(QuantityNames[column])) {
      return UnitTypes.Length;
    } else if (
      this.quantitiesUnitTypeMapping.areaTypeQuantities.includes(QuantityNames[column]) ||
      this.quantitiesUnitTypeMapping.perimeterTypesQuantities.includes(QuantityNames[column])
    ) {
      return UnitTypes.Area;
    } else if (this.quantitiesUnitTypeMapping.volumeTypeQuantities.includes(QuantityNames[column])) {
      return UnitTypes.Volume;
    } else {
      return undefined;
    }
  }

  getUnitBasedOnTypeAndMeasurementSystem(unitType: UnitTypes, measurementSystem: MeasurementSystem): string {
    return UnitDefinitions[unitType]?.[measurementSystem] || '';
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
        return documentNames.find((details) => details.id === cell.data.jobModelId)?.name;
      case this.takeoffItemGridColumnDefinition.origin.dataField:
        if (cell.value === OriginType.manual) {
          return this.translocoService.translate(`quantityTakeoffFeature.origin.manual`);
        } else if (cell.value === OriginType.model3D) {
          return this.translocoService.translate(`quantityTakeoffFeature.origin.model3D`);
        } else if (cell.value === this.variesString) {
          return this.translocoService.translate(`quantityTakeoffFeature.origin.varies`);
        }
      case this.jobModelProperties.filter((property) => property === cell.column.dataField)[0]:
        if (cell.value === this.variesString) {
          return this.translocoService.translate(`quantityTakeoffFeature.varies`);
        }
      default:
        return cell.value;
    }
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
    return this.takeoffItemGridColumnDefinition.getPropertiesColumnConfigurations(columnName);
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
