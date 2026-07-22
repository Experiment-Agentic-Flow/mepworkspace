import { inject, Injectable } from '@angular/core';
import {
  MEPColumnOptions,
  MEPGridOptions,
  createGridOptions,
  createToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import {
  getItemTypesByIndustry,
  ItemType,
  OriginType,
  OriginTypeTranslated,
  PsetDefinition,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { TranslocoService } from '@jsverse/transloco';
import DataSource from 'devextreme/data/data_source';
import {
  getUnitForPropertyType,
  QuantityTakeoffManagerFacade,
  CustomPropertiesFacade,
  MergePropertiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { distinctUntilChanged, filter, firstValueFrom, Subject, takeUntil } from 'rxjs';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { invisibleUnicodeText } from '@hcworkspace/livecount/quantity-takeoff/model';
import { TakeoffItemDataSourceConfig } from './takeoff-item-data-source-config';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { ActivePropertiesInfo, Model3D, PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';
import { cloneDeep } from 'lodash';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridConfig {
  options: MEPGridOptions;
  itemTypes: ItemType[];
  quantityTakeoffItemDetailColumns: string[];
  rowSelector: string = 'rowSelector';
  detailExpand: string = 'detailExpand';
  varies: string = 'Varies';
  selectedEstimateMeasurementSystem: string;
  validEditOperations = [
    ValidEditOperations.filtering,
    ValidEditOperations.orderChange,
    ValidEditOperations.resizing,
    ValidEditOperations.sorting,
  ];
  private itemDescriptionForUnassigned = this.translocoService.translate(
    `quantityTakeoffFeature.itemDescription.unassigned`
  );
  private modelsList: Model3D[] = [];
  private unsubscribe$ = new Subject<void>();
  is3DViewerVisible: boolean = true;

  private readonly customPropertiesFacade = inject(CustomPropertiesFacade);
  private readonly mergePropertiesFacade = inject(MergePropertiesFacade);

  constructor(
    private takeoffItemGridColumnDefinition: TakeoffItemGridColumnDefinition,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private takeoffItemDataSourceConfig: TakeoffItemDataSourceConfig,
    private modelsApi: ModelsApi,
    private estimatesApi: EstimatesApi
  ) {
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

    this.estimatesApi.selectedEstimate$.pipe(takeUntilDestroyed()).subscribe((estimate) => {
      // Initialize item types with translated display names for dropdown
      this.itemTypes = getItemTypesByIndustry(estimate.industry, true).map((itemType) => ({
        id: itemType,
        name: this.translocoService.translate(`quantityTakeoffFeature.itemTypes.${itemType}`),
      }));
    });

    this.quantityTakeoffItemDetailColumns = [
      this.rowSelector,
      this.takeoffItemGridColumnDefinition.itemDescription.name,
      this.takeoffItemGridColumnDefinition.itemType.name,
      this.takeoffItemGridColumnDefinition.origin.name,
      this.takeoffItemGridColumnDefinition.documentName.name,
      this.takeoffItemGridColumnDefinition.count.name,
    ];
    this.estimatesApi.selectedEstimateMeasurementSystem$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((measurementSystem) => measurementSystem !== undefined)
      )
      .subscribe((measurementSystem) => {
        this.selectedEstimateMeasurementSystem = measurementSystem;
      });
    this.modelsApi.models$.pipe(takeUntil(this.unsubscribe$)).subscribe((models) => {
      this.modelsList = models || [];
    });

    this.quantityTakeoffManagerFacade.show3DView$
      .pipe(takeUntil(this.unsubscribe$), distinctUntilChanged())
      .subscribe((show3DView) => {
        this.is3DViewerVisible = show3DView;
      });
  }
  /*
   * Initializes the grid configurations with basic columns and toolbar options
   * it is still appropriate to keep this method in the configuration file
   * as in the future, if we need to add more configurations such as 3D property columns and user-defined columns
   * we can add them here
   */
  public async initializeConfigurations(): Promise<void> {
    this.options = createGridOptions({
      columns: this.getAllApplicableColumns(),
      toolbarOptions: createToolbarOptions(),
    });
    const userId = await firstValueFrom(this.stateService.userId$);
    this.options.stateStoring.storageKey = `takeoff-manager-grid-user-state-${userId}`;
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

  /**
   * Creates a DevExtreme DataSource configured to load quantity takeoff items from OPFS
   * @param selectedEstimateId The ID of the currently selected estimate
   * @param parentId Optional ID to load child elements instead of parent items
   * @returns Configured DevExtreme DataSource
   */
  getDataSourceConfiguration(parentId?: string): DataSource {
    this.quantityTakeoffManagerFacade.loadTakeoffManager(parentId);
    return this.takeoffItemDataSourceConfig.getDataSourceConfiguration(parentId);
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
        return this.getDocumentName(cell);
      case this.takeoffItemGridColumnDefinition.origin.dataField:
        if (cell.value === OriginType.manual) {
          return this.translocoService.translate(`quantityTakeoffFeature.origin.manual`);
        } else if (cell.value === OriginType.model3D) {
          return this.translocoService.translate(`quantityTakeoffFeature.origin.model3D`);
        } else if (cell.value === OriginType.varies) {
          return this.translocoService.translate(`quantityTakeoffFeature.origin.varies`);
        }
      case this.takeoffItemGridColumnDefinition.itemDescription.dataField:
        return (cell.value as string)?.replace(invisibleUnicodeText, this.itemDescriptionForUnassigned);
      default:
        if (cell.column.dataField.includes(',')) {
          if (cell.value && cell.value === this.varies) {
            return this.translocoService.translate(`quantityTakeoffFeature.varies`);
          }
        }
        return cell.value;
    }
  };

  private getDocumentName = (cell) => {
    const documentNames: { id: string; name: string }[] = this.stateService.getAllDocumentNames();

    if (!!cell.data.jobModelId) {
      const jobModelId = cell.data.jobModelId;
      const jobModelDocument = documentNames.find((doc) => doc.id === jobModelId);

      return jobModelDocument.name;
    }

    const drawingIds = Object.keys(cell.data)
      .filter((key) => !!cell.data[key]?.annotationId)
      .map((key) => cell.data[key].drawingId)
      .filter((drawingId) => !!drawingId);

    return [...new Set(drawingIds)]
      .map((drawingId) => {
        const document = documentNames.find((doc) => doc.id === drawingId);
        return document?.name;
      })
      .filter((name) => !!name)
      .join(', ');
  };

  getQuantityCellPropertyType = (cell) => {
    if (this.is3DViewerVisible) return undefined;
    // For the count column return Number so callers know it's a count-type quantity
    if (cell.column.name === this.takeoffItemGridColumnDefinition.count.name) return PropertyType.Number;

    // Check custom properties first — column name matches custom property ID
    const customProperty = this.customPropertiesFacade.customProperties().find((cp) => cp.id === cell.column.name);
    if (customProperty) {
      return customProperty.propertyType;
    }

    const propertyInfo = this.findPropertyInfoByColumnName(cell.column.name);
    return propertyInfo?.propertyType;
  };

  getPropertiesColumnConfiguration(columnName: string) {
    const unitSuffix = this.getUnitFor3DPropertyColumn(columnName);
    return this.takeoffItemGridColumnDefinition.getPropertiesColumnConfigurations(columnName, unitSuffix);
  }

  getCustomPropertyColumnConfig(column: PropertyInfo): MEPColumnOptions {
    const unitSymbol = getUnitForPropertyType(
      column.type,
      this.selectedEstimateMeasurementSystem === MeasurementSystem.MetricScale
    );
    const unitSuffix = unitSymbol ? ` (${unitSymbol})` : '';
    return this.takeoffItemGridColumnDefinition.getNon3DPropertiesColumnConfiguration(
      column.id,
      column.name,
      unitSuffix,
      column.type
    );
  }

  getUnitFor3DPropertyColumn(columnName: string): string {
    const propertyInfo = this.findPropertyInfoByColumnName(columnName);
    if (!propertyInfo || propertyInfo?.propertyType === undefined) {
      return '';
    }

    const unitSymbol = getUnitForPropertyType(
      propertyInfo.propertyType,
      this.selectedEstimateMeasurementSystem === MeasurementSystem.MetricScale
    );
    return unitSymbol ? ` (${unitSymbol})` : '';
  }

  private findPropertyInfoByColumnName(columnName: string): PsetDefinition {
    if (!this.modelsList?.length) {
      return undefined;
    }

    let basePropertyKey = columnName;
    let targetModel: Model3D | undefined;

    for (const model of this.modelsList) {
      if (model?.id && columnName.endsWith(`_${model.id}`)) {
        basePropertyKey = columnName.replace(`_${model.id}`, '');
        targetModel = model;
        break;
      }
    }

    if (targetModel?.activeProperties?.length) {
      return targetModel.activeProperties.find((prop) => `${prop.propertyName},${prop.pSetName}` === basePropertyKey);
    }
    return undefined;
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
      default:
        return false;
    }
  }

  getAllApplicableColumns(): MEPColumnOptions[] {
    const activatedColumns: { columnOption: MEPColumnOptions; activatedDate: Date }[] = [];

    // Collect 3D property columns
    this.modelsList?.forEach((model) => {
      if (model?.activeProperties?.length) {
        const cloneActiveProperties = cloneDeep(model.activeProperties);
        cloneActiveProperties.forEach((prop) => {
          activatedColumns.push({
            columnOption: this.getPropertiesColumnConfiguration(`${prop.propertyName},${prop.pSetName}_${model.id}`),
            activatedDate: new Date(prop.activatedDate),
          });
        });
      }
    });

    // Collect custom property columns
    const customProperties = this.customPropertiesFacade.customProperties();
    customProperties.forEach((cp) => {
      activatedColumns.push({
        columnOption: this.getCustomPropertyColumnConfig({
          id: cp.id!,
          name: cp.propertyName,
          type: cp.propertyType,
        } as PropertyInfo),
        activatedDate: new Date(cp.activatedDate),
      });
    });

    // Collect merge property columns
    const mergeProperties = this.mergePropertiesFacade.mergedProperties();
    mergeProperties.forEach((mp) => {
      activatedColumns.push({
        columnOption: this.getCustomPropertyColumnConfig({
          id: mp.id,
          name: mp.name,
          type: PropertyType[mp.dataType as keyof typeof PropertyType],
        } as PropertyInfo),
        activatedDate: new Date(mp.activatedDate),
      });
    });

    // Sort all activated columns (3D + custom + merge) together by activated date
    activatedColumns.sort((a, b) => a.activatedDate.getTime() - b.activatedDate.getTime());

    return [
      this.takeoffItemGridColumnDefinition.itemDescription,
      this.takeoffItemGridColumnDefinition.itemType,
      this.takeoffItemGridColumnDefinition.origin,
      this.takeoffItemGridColumnDefinition.documentName,
      this.takeoffItemGridColumnDefinition.count,
      ...activatedColumns.map((col) => col.columnOption),
    ];
  }

  updateActivePropertiesInModelsList(activeProperties: ActivePropertiesInfo[]) {
    this.modelsList = this.modelsList.map((model) => {
      const updatedActiveProperties = activeProperties.find((activeProperty) => activeProperty.jobModelId === model.id);
      if (updatedActiveProperties) {
        return {
          ...model,
          activeProperties: updatedActiveProperties.activeProperties,
        };
      }
      return model;
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}

export enum ValidEditOperations {
  sorting = 'sortOrder',
  filtering = 'filterValue',
  orderChange = 'visibleIndex',
  resizing = 'width',
}
