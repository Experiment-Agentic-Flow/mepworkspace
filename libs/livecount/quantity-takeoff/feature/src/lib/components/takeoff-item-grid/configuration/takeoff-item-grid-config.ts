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
  PropertyDetail,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import {
  QuantityTakeoffService,
  QuantityTakeoffOPFSService,
  loadTakeoffManager,
  takeoffManagerLoadedSuccess,
  QuantityTakeoffPartialState,
  ConnectFileItem,
  ChangeSet,
  updateChangeSetRequest,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Observable, filter, firstValueFrom, forkJoin, from, map, tap, lastValueFrom } from 'rxjs';
import { ActivePropertiesInfo } from '@hcworkspace/livecount/models/model';
import { Store } from '@ngrx/store';
import { MeasurementSystem, Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { UnitTypes, UnitDefinitions } from '../../../assets/default-data/unit-definitions';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { PropertyTypeToUnitTypeMap } from '../../../assets/default-data/property-type-to-unit-type-map';
import { invisibleUnicodeText } from '../../../constants/constants';
import { v } from '@angular/cdk/scrolling-module.d-BvCGMKMo';
import { DEFAULT_CONNECT_FILE_ITEM_FIELDS } from 'libs/livecount/quantity-takeoff/data-access/src/lib/constants/constants';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridConfig {
  options: MEPGridOptions;
  itemTypes: ItemType[];
  quantityTakeoffItemDetailColumns: string[];
  rowSelector: string = 'rowSelector';
  detailExpand: string = 'detailExpand';
  varies: string = 'Varies';
  jobModelProperties: string[];
  selectedEstimateMeasurementSystem: MeasurementSystem;
  validEditOperations = [
    ValidEditOperations.filtering,
    ValidEditOperations.orderChange,
    ValidEditOperations.resizing,
    ValidEditOperations.sorting,
  ];
  loadedItems: ConnectFileItem[] = [];
  loadedElements: ConnectFileItem[] = [];
  private itemDescriptionForUnassigned = this.translocoService.translate(
    `quantityTakeoffFeature.itemDescription.unassigned`
  );
  private active3DPropertiesList: ActivePropertiesInfo[] = [];

  setActiveProperties(value: ActivePropertiesInfo[]) {
    this.active3DPropertiesList = value || [];
  }

  getActive3DPropertiesList(): ActivePropertiesInfo[] {
    return this.active3DPropertiesList;
  }

  private fieldsToProject: (keyof ConnectFileItem)[] = [];

  constructor(
    private takeoffItemGridColumnDefinition: TakeoffItemGridColumnDefinition,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private quantityTakeoffService: QuantityTakeoffService,
    private quantityTakeoffOPFSService: QuantityTakeoffOPFSService,
    private store: Store<QuantityTakeoffPartialState>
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
    return [
      this.takeoffItemGridColumnDefinition.itemDescription,
      this.takeoffItemGridColumnDefinition.itemType,
      this.takeoffItemGridColumnDefinition.origin,
      this.takeoffItemGridColumnDefinition.documentName,
      this.takeoffItemGridColumnDefinition.count,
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

  updateFieldsToProject = (fields: (keyof ConnectFileItem)[]) => {
    this.fieldsToProject = fields || [];
  };

  getFieldsToProject(): (keyof ConnectFileItem)[] | undefined {
    // If fieldsToProject is empty, return undefined
    return this.fieldsToProject.length > 0 ? this.fieldsToProject : undefined;
  }

  /**
   * Creates a DevExtreme DataSource configured to load quantity takeoff items from OPFS
   * @param selectedEstimateId The ID of the currently selected estimate
   * @param parentId Optional ID to load child elements instead of parent items
   * @returns Configured DevExtreme DataSource
   */
  getDataSourceConfiguration(selectedEstimateId: string, parentId?: string): DataSource {
    this.store.dispatch(loadTakeoffManager());
    // Validate input to prevent unnecessary API calls
    if (!selectedEstimateId) {
      console.warn('getDataSourceConfiguration called without a valid estimate ID');
      return new DataSource({
        key: 'id',
        load: () => Promise.resolve({ data: [], totalCount: 0 }),
      });
    }

    return new DataSource({
      key: 'id',
      load: () => {
        // Get fields to project from loadOptions.select if available
        const fieldsToLoad = this.getFieldsToProject();

        // Select the appropriate data source based on whether we're loading
        // parent items or child elements
        const dataObservable = parentId
          ? this.quantityTakeoffOPFSService.loadEstimateElements(selectedEstimateId, parentId, fieldsToLoad)
          : this.quantityTakeoffOPFSService.loadEstimateItems(selectedEstimateId, fieldsToLoad);

        // Convert observable to promise and handle results
        return firstValueFrom(
          dataObservable.pipe(
            filter((items) => !!items),
            tap((items) =>
              parentId ? (this.loadedElements = this.loadedElements.concat(items)) : (this.loadedItems = items)
            )
          )
        )
          .then((items) => ({
            data: items,
            totalCount: items.length,
          }))
          .catch((error) => {
            console.error(`Failed to load takeoff items for estimate ${selectedEstimateId}:`, error);
            return { data: [], totalCount: 0 }; // Return properly structured empty result
          });
      },
      onChanged: () => this.store.dispatch(takeoffManagerLoadedSuccess()),
      update: async (key, values) => {
        const updateRequest: updateChangeSetRequest = {
          id: key,
          estimateId: selectedEstimateId,
          parentId: parentId ?? null,
          changeset: Object.keys(values).reduce((acc, prop) => {
            acc = {
              fieldName: prop,
              value: typeof values[prop].value === 'string' ? values[prop].value : JSON.stringify(values[prop].value),
            } as ChangeSet;
            return acc;
          }, {} as ChangeSet),
        };
        return lastValueFrom(this.quantityTakeoffService.updateTakeoffItem(updateRequest)).then(async (response) => {
          if (response) {
            return await this.handleUpdate(selectedEstimateId, parentId, key, values);
          } else {
            throw new Error('Update failed');
          }
        });
      },
    });
  }

  /**
   * Handles the update of a takeoff item or element
   * @param parentId Optional ID of the parent item if updating an element
   * @param selectedEstimateId The ID of the currently selected estimate
   * @param key The unique identifier of the item to update
   * @param values The new values to apply to the item
   * @returns Promise resolving to true if update was successful, false otherwise
   */
  private async handleUpdate(
    selectedEstimateId: string,
    parentId: string,
    key: string,
    values: Record<string, { value: any }>
  ): Promise<boolean> {
    const targetArray = parentId ? this.loadedElements : this.loadedItems;
    const item = targetArray.find((i) => i.id === key);
    if (!item) return false;

    let parentItem: ConnectFileItem | undefined;
    const propertyUpdated = Object.keys(values)[0];
    // Update Item with the latest values
    const incomingPropertyChange = values[propertyUpdated];
    const existingProperty = item[propertyUpdated];
    const newValue = incomingPropertyChange.value !== undefined ? incomingPropertyChange.value : incomingPropertyChange;
    let prevValue = 0;

    // PropertyDetail type
    if (existingProperty && typeof existingProperty === 'object' && existingProperty.hasOwnProperty('value')) {
      prevValue = existingProperty.value;
      if (prevValue !== newValue) {
        if (!parentId || !existingProperty.isManuallyEdited) existingProperty.originalValue = prevValue;
        existingProperty.value = newValue;
        existingProperty.isManuallyEdited = true;
      }
      item[propertyUpdated] = existingProperty;
    } else {
      // Primitive or non-PropertyDetail
      if (!existingProperty && !DEFAULT_CONNECT_FILE_ITEM_FIELDS.includes(propertyUpdated)) {
        const property = {
          value: newValue,
          originalValue: null,
          isManuallyEdited: true,
          quantityTakeoffId: null,
          annotationId: null,
          hasAnnotation: false,
        } as PropertyDetail;
        item[propertyUpdated] = property;
      }
    }
    if (parentId && !DEFAULT_CONNECT_FILE_ITEM_FIELDS.includes(propertyUpdated)) {
      parentItem = this.loadedItems.find((i) => i.id === parentId);
      this.updateParentItemOnElementUpdate(parentItem, propertyUpdated, newValue, prevValue);
    }

    // Persist the update
    return await this.updateEstimateItemOrElementOnOPFS(
      selectedEstimateId,
      item,
      propertyUpdated,
      parentId,
      parentItem
    );
  }

  /**
   * Updates the parent item when an element is updated
   * @param parentItem The parent item to update
   * @param prop The property being updated
   * @param newValue The new value for the property
   * @param prevValue The previous value of the property
   */
  private updateParentItemOnElementUpdate(
    parentItem: ConnectFileItem | undefined,
    prop: string,
    newValue: number,
    prevValue: number
  ): void {
    // Update parent if needed
    if (!parentItem[prop]) {
      parentItem[prop] = {
        value: newValue,
        originalValue: null,
        isManuallyEdited: false,
        annotationId: null,
        hasAnnotation: false,
        quantityTakeoffId: null,
        propertyType: null,
      } as PropertyDetail;
    } else if (!parentItem[prop].isManuallyEdited) {
      parentItem[prop].originalValue = parentItem[prop].value;
      parentItem[prop].value = parentItem[prop].value + (newValue - prevValue);
    } else {
      //update Original value, if isManuallyEdited is true, So that the aggregated will be correct on reverting
      parentItem[prop].originalValue = parentItem[prop].value + (newValue - prevValue);
    }
  }

  /**
   * Updates the estimate item or element on OPFS
   * @param selectedEstimateId The ID of the currently selected estimate
   * @param item The item to update
   * @param parentId Optional ID of the parent item if updating an element
   * @param parentItem Optional parent item if updating an element
   * @returns Promise resolving to true if update was successful, false otherwise
   */
  private async updateEstimateItemOrElementOnOPFS(
    selectedEstimateId: string,
    item: ConnectFileItem,
    propertyUpdated: string,
    parentId?: string,
    parentItem?: ConnectFileItem
  ): Promise<boolean> {
    // Persist the update
    if (parentId && parentItem) {
      const result = await lastValueFrom(
        forkJoin({
          elementsSaved: this.quantityTakeoffOPFSService.updateEstimateElement(
            selectedEstimateId,
            item.id,
            propertyUpdated,
            item[propertyUpdated]
          ),
          itemsSaved: this.quantityTakeoffOPFSService.updateEstimateItem(
            selectedEstimateId,
            parentItem.id,
            propertyUpdated,
            parentItem[propertyUpdated]
          ),
        })
      );
      const success = result.itemsSaved && result.elementsSaved;
      if (!success) {
        console.error(`Failed to update processed items or elements for estimate ${selectedEstimateId}`);
      }
      return success;
    } else {
      await this.quantityTakeoffOPFSService.updateEstimateItem(
        selectedEstimateId,
        item.id,
        propertyUpdated,
        item[propertyUpdated]
      );
      return true;
    }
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
        if (cell.column.dataField.includes(',')) {
          if (cell.value && cell.value === this.varies) {
            return this.translocoService.translate(`quantityTakeoffFeature.varies`);
          }
        }
        return cell.value;
    }
  };

  getPropertiesColumnConfiguration(columnName: string) {
    const unitSuffix = this.getUnitFor3DPropertyColumn(columnName);
    return this.takeoffItemGridColumnDefinition.getPropertiesColumnConfigurations(columnName, unitSuffix);
  }

  getUnitFor3DPropertyColumn(columnName: string): string {
    const propertyInfo = this.findPropertyInfoByColumnName(columnName);
    if (!propertyInfo || propertyInfo.propertyType === undefined) {
      return '';
    }
    const unitType = this.getUnitTypeForPropertyColumn(propertyInfo.propertyType);
    if (!unitType) {
      return '';
    }
    const unitSymbol = UnitDefinitions[unitType]?.[this.selectedEstimateMeasurementSystem];
    return unitSymbol ? ` (${unitSymbol})` : '';
  }
  private findPropertyInfoByColumnName(columnName: string): any {
    for (const propertyGroup of this.active3DPropertiesList || []) {
      if (propertyGroup?.activeProperties?.length) {
        const propertyInfo = propertyGroup.activeProperties.find(
          (prop) => `${prop.propertyName},${prop.pSetName}` === columnName
        );
        if (propertyInfo) {
          return propertyInfo;
        }
      }
    }
    return undefined;
  }
  getUnitTypeForPropertyColumn(propertyType: PropertyType): UnitTypes | undefined {
    return PropertyTypeToUnitTypeMap[propertyType];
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
    const active3DProperties = this.active3DPropertiesList?.reduce((result, propItem) => {
      if (propItem?.activeProperties?.length) {
        return [
          ...result,
          ...propItem.activeProperties.map((prop) =>
            this.getPropertiesColumnConfiguration(`${prop.propertyName},${prop.pSetName}`)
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
}

export enum ValidEditOperations {
  sorting = 'sortOrder',
  filtering = 'filterValue',
  orderChange = 'visibleIndex',
  resizing = 'width',
}
