import { Injectable } from '@angular/core';
import {
  MEPColumnOptions,
  MEPGridOptions,
  createGridOptions,
  createToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { ItemType, OriginType, OriginTypeTranslated } from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { QuantityTakeoffService, RequestOptions } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { firstValueFrom, Subject } from 'rxjs';
import { invisibleUnicodeText } from '../../../constants/constants';
import { ActivePropertiesInfo, PropertyInfo } from '@hcworkspace/livecount/models/model';
import { MeasurementSystem, Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { UnitTypes, UnitDefinitions } from '../../../assets/default-data/unit-definitions';
import { PropertyType } from '@hcworkspace/livecount/models/model';


@Injectable({ providedIn: 'root' })
export class TakeoffItemGridConfig {
  options: MEPGridOptions;
  itemTypes: ItemType[];
  quantityTakeoffItemDetailColumns: string[];
  rowSelector: string = 'rowSelector';
  detailExpand: string = 'detailExpand';
  jobModelProperties: string[];
  selectedEstimateMeasurementSystem: MeasurementSystem;
  selectedEstimateId: string;
  validEditOperations = [
    ValidEditOperations.filtering,
    ValidEditOperations.orderChange,
    ValidEditOperations.resizing,
    ValidEditOperations.sorting,
  ];
  private itemDescriptionForUnassigned = this.translocoService.translate(
    `quantityTakeoffFeature.itemDescription.unassigned`
  );
  private active3DPropertiesList: ActivePropertiesInfo[] = [];

  activePropertiesList(value: ActivePropertiesInfo[]) {
    this.active3DPropertiesList = value || [];
  }

  constructor(
    private takeoffItemGridColumnDefinition: TakeoffItemGridColumnDefinition,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private quantityTakeoffService: QuantityTakeoffService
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

    this.itemTypes = this.quantityTakeoffService.getItemTypes();
    this.quantityTakeoffItemDetailColumns = [
      this.rowSelector,
      this.takeoffItemGridColumnDefinition.itemDescription.name,
      this.takeoffItemGridColumnDefinition.itemType.name,
      this.takeoffItemGridColumnDefinition.origin.name,
      this.takeoffItemGridColumnDefinition.documentName.name,
      this.takeoffItemGridColumnDefinition.count.name,
    ];
  }

  /*
   * Initializes the grid configurations with basic columns and toolbar options
   * it is still appropriate to keep this method in the configuration file
   * as in the future, if we need to add more configurations such as 3D property columns and user-defined columns
   * we can add them here
   */
  public async initializeConfigurations(selectedEstimate: Estimate): Promise<void> {
    this.selectedEstimateMeasurementSystem = selectedEstimate.measurementSystem;
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
    const userId = await firstValueFrom(this.stateService.userId$);
    this.options.stateStoring.storageKey = `takeoff-manager-grid-user-state-${userId}`;
  }

  getGridColumns(): MEPColumnOptions[] {
    const active3DProperties = this.active3DPropertiesList?.reduce((result, propItem) => {
      if (propItem?.activeProperties?.length) {
        return [
          ...result,
          ...propItem.activeProperties.map((prop) =>
            this.takeoffItemGridColumnDefinition.getPropertiesColumnConfigurations(
              `${prop.propertyName},${prop.pSetName}`
            )
          ),
        ];
      }
      return result;
    }, []);
    return [
      this.takeoffItemGridColumnDefinition.itemDescription,
      this.takeoffItemGridColumnDefinition.itemType,
      this.takeoffItemGridColumnDefinition.origin,
      this.takeoffItemGridColumnDefinition.documentName,
      this.takeoffItemGridColumnDefinition.count,
      ...active3DProperties,
    ];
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
        } else if (cell.value === OriginType.varies) {
          return this.translocoService.translate(`quantityTakeoffFeature.origin.varies`);
        }
      case this.takeoffItemGridColumnDefinition.itemDescription.dataField:
        return (cell.value as string)?.replace(invisibleUnicodeText, this.itemDescriptionForUnassigned);
      default:
        return cell.value;
    }
  };

  getPropertiesColumnConfiguration(columnName: string, unitSuffix?: string) {
    return this.takeoffItemGridColumnDefinition.getPropertiesColumnConfigurations(columnName, unitSuffix);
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

  getAllApplicableColumns() {
    //All Applicable Columns other than Row selector
    return [...this.quantityTakeoffItemDetailColumns.filter((column) => column !== this.rowSelector)];
  }
  
  getUnitFor3DPropertyColumn(columnName: string): string {
    const measurementSystem = this.selectedEstimateMeasurementSystem;
    for (const propItem of this.active3DPropertiesList || []) {
      if (propItem?.activeProperties?.length) {
        const propertyInfo = propItem.activeProperties.find((prop) => `${prop.propertyName},${prop.pSetName}` === columnName);
        if (propertyInfo && propertyInfo.propertyType !== undefined) {
          return this.getUnitHeaderForPropertyColumn(propertyInfo.propertyType, measurementSystem);
        }
      }
    }
    return '';
  }

  getUnitHeaderForPropertyColumn(propertyType: PropertyType, measurementSystem: MeasurementSystem): string {
    const unitType = this.getUnitTypeForPropertyColumn(propertyType);
    const unitSuffix = this.getUnitBasedOnTypeAndMeasurementSystem(unitType, measurementSystem);
    return unitSuffix ? ` (${unitSuffix})` : '';
  }

  getUnitTypeForPropertyColumn(propertyType: PropertyType): UnitTypes | undefined {
    switch (propertyType) {
      case PropertyType.LengthMeasure:
        return UnitTypes.Length;
      case PropertyType.AreaMeasure:
        return UnitTypes.Area;
      case PropertyType.VolumeMeasure:
        return UnitTypes.Volume;
      default:
        return undefined;
    }
  }

  getUnitBasedOnTypeAndMeasurementSystem(
    unitType: UnitTypes | undefined,
    measurementSystem: MeasurementSystem
  ): string {
    return unitType ? UnitDefinitions[unitType]?.[measurementSystem] || '' : '';
  }

 

}

export enum ValidEditOperations {
  sorting = 'sortOrder',
  filtering = 'filterValue',
  orderChange = 'visibleIndex',
  resizing = 'width',
}
