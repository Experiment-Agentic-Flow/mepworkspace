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
  ChangeSetUpdateRequest,
  PRIMITIVE_FIELDS,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { filter, firstValueFrom, forkJoin, tap, lastValueFrom } from 'rxjs';
import { ActivePropertiesInfo } from '@hcworkspace/livecount/models/model';
import { Store } from '@ngrx/store';
import { MeasurementSystem, Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { UnitTypes, UnitDefinitions } from '../../../assets/default-data/unit-definitions';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { PropertyTypeToUnitTypeMap } from '../../../assets/default-data/property-type-to-unit-type-map';
import { invisibleUnicodeText } from '../../../constants/constants';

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
      return this.createEmptyDataSource();
    }

    return this.createDataSourceConfiguration(selectedEstimateId, parentId);
  }

  /**
   * Creates an empty DataSource when no valid estimate ID is provided
   * @returns Empty DataSource configuration
   */
  private createEmptyDataSource(): DataSource {
    return new DataSource({
      key: 'id',
      load: () => Promise.resolve({ data: [], totalCount: 0 }),
    });
  }

  /**
   * Creates a fully configured DataSource with load and update handlers
   * @param selectedEstimateId The ID of the currently selected estimate
   * @param parentId Optional ID to load child elements instead of parent items
   * @returns Configured DataSource
   */
  private createDataSourceConfiguration(selectedEstimateId: string, parentId?: string): DataSource {
    return new DataSource({
      key: 'id',
      load: () => this.loadTakeoffData(selectedEstimateId, parentId),
      onChanged: () => this.store.dispatch(takeoffManagerLoadedSuccess()),
      update: (key, values) => this.handleGridUpdate(selectedEstimateId, parentId, key, values),
    });
  }

  /**
   * Loads takeoff data (items or elements) from OPFS
   * @param selectedEstimateId The ID of the currently selected estimate
   * @param parentId Optional ID to load child elements instead of parent items
   * @returns Promise with loaded data
   */
  private loadTakeoffData(
    selectedEstimateId: string,
    parentId?: string
  ): Promise<{ data: ConnectFileItem[]; totalCount: number }> {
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
        tap((items) => this.setLoadedItemsOrElements(items, parentId))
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
  }

  /**
   * Updates loadedItems or loadedElements based on parentId and deduplicates elements by id.
   * @param items The items to update
   * @param parentId The parentId if loading elements, undefined if loading items
   */
  private setLoadedItemsOrElements(items: ConnectFileItem[], parentId?: string): void {
    if (parentId) {
      // Replace or add elements by id, keeping only the latest for each id
      const updatedIds = items.map((i) => i.id);
      // Remove any elements with ids that are being updated
      this.loadedElements = this.loadedElements.filter((e) => !updatedIds.includes(e.id));
      // Add the new/updated items
      this.loadedElements = [...this.loadedElements, ...items];
    } else {
      this.loadedItems = items;
    }
  }

  /**
   * Handles grid updates by creating and processing a change set request
   * @param selectedEstimateId The ID of the currently selected estimate
   * @param parentId Optional ID of parent item if updating an element
   * @param key The ID of the item being updated
   * @param values The values to update
   * @returns Promise resolving to operation success
   */
  private async handleGridUpdate(
    selectedEstimateId: string,
    parentId: string,
    key: string,
    values: any
  ): Promise<boolean> {
    const updatedProperty = Object.keys(values)[0];
    if (!updatedProperty) {
      console.warn('No valid property to update');
      return Promise.resolve(false);
    }

    const updateRequest = this.createChangeSetRequest(key, selectedEstimateId, parentId, updatedProperty, values);

    return lastValueFrom(this.quantityTakeoffService.updateTakeoffItem(updateRequest)).then(async (response) => {
      if (response) {
        return await this.applyItemUpdate(selectedEstimateId, parentId, key, values);
      } else {
        throw new Error('Update failed');
      }
    });
  }

  /**
   * Creates a ChangeSetUpdateRequest from grid update parameters
   * @param itemId The ID of the item being updated
   * @param estimateId The ID of the estimate
   * @param parentId Optional ID of parent item
   * @param propertyName The name of the property being updated
   * @param values The values containing the update
   * @returns ChangeSetUpdateRequest for the update operation
   */
  private createChangeSetRequest(
    itemId: string,
    estimateId: string,
    parentId: string,
    propertyName: string,
    values: any
  ): ChangeSetUpdateRequest {
    const propertyValue = values[propertyName].value;
    const serializedValue = typeof propertyValue === 'string' ? propertyValue : JSON.stringify(propertyValue);

    return {
      id: itemId,
      estimateId: estimateId,
      parentId: parentId ?? null,
      changeset: {
        fieldName: propertyName,
        value: serializedValue,
      },
    };
  }

  /**
   * Handles the update of a takeoff item or element
   * @param selectedEstimateId The ID of the currently selected estimate
   * @param parentId Optional ID of the parent item if updating an element
   * @param key The unique identifier of the item to update
   * @param values The new values to apply to the item
   * @returns Promise resolving to true if update was successful, false otherwise
   */
  private async applyItemUpdate(
    selectedEstimateId: string,
    parentId: string,
    key: string,
    values: Record<string, { value: any }>
  ): Promise<boolean> {
    // Find the item to update
    const item = this.findItemToUpdate(key, parentId);
    if (!item) {
      return false;
    }
    const propertyUpdated = Object.keys(values)[0];
    if (!propertyUpdated) {
      return false;
    }

    // Extract property values
    const incomingPropertyChange = values[propertyUpdated];
    const existingProperty = item[propertyUpdated];
    const newValue = this.extractNewValue(incomingPropertyChange);

    // Apply the update to the item
    const prevValue = this.updateItemProperty(item, propertyUpdated, existingProperty, newValue);

    // Handle parent item updates if needed
    const parentItem = this.handleParentItemUpdate(parentId, propertyUpdated, newValue, prevValue);

    // Persist the update
    return this.updateEstimateItemOrElementOnOPFS(selectedEstimateId, item, propertyUpdated, parentId, parentItem);
  }

  /**
   * Finds the item to be updated in the appropriate array (items or elements)
   * @param key The ID of the item to find
   * @param parentId Optional parent ID indicating whether to look in elements or items
   * @returns The found item or undefined if not found
   */
  private findItemToUpdate(key: string, parentId?: string): ConnectFileItem | undefined {
    const targetArray = parentId ? this.loadedElements : this.loadedItems;
    return targetArray.find((i) => i.id === key);
  }

  /**
   * Extracts the new value from an incoming property change
   * @param propertyChange The incoming property change object
   * @returns The extracted value
   */
  private extractNewValue(propertyChange: { value: number | string } | any): any {
    return propertyChange.value !== undefined ? propertyChange.value : propertyChange;
  }

  /**
   * Updates the property of an item based on its type (PropertyDetail or primitive)
   * @param item The item to update
   * @param propertyName The name of the property to update
   * @param existingProperty The existing property value
   * @param newValue The new value for the property
   * @param parentId Optional parent ID for determining update behavior
   * @returns The previous value (for parent aggregation calculations)
   */
  private updateItemProperty(
    item: ConnectFileItem,
    propertyName: string,
    existingProperty: any,
    newValue: number | string
  ): number {
    let prevValue = 0;

    // PropertyDetail type
    if (this.isPropertyDetail(existingProperty)) {
      prevValue = existingProperty.value;
      if (prevValue !== newValue) {
        // Set originalValue if, it is not manually edited
        if (!existingProperty.isManuallyEdited) {
          existingProperty.originalValue = prevValue;
        }
        existingProperty.value = newValue;
        existingProperty.isManuallyEdited = true;
      }
      item[propertyName] = existingProperty;
    }
    // Create new PropertyDetail for custom properties
    else if (!existingProperty && !this.isPrimitiveField(propertyName)) {
      const propertyType = this.getPropertyTypeForItemElement(item, propertyName);
      item[propertyName] = this.createNewPropertyDetail(newValue, true, propertyType);
    }

    return prevValue;
  }

  /**
   * Determines if a property is a PropertyDetail object
   * @param property The property to check
   * @returns True if the property is a PropertyDetail object
   */
  private isPropertyDetail(property: any): boolean {
    return property && typeof property === 'object' && property.hasOwnProperty('value');
  }

  /**
   * Checks if a field is one of the default fields
   * @param fieldName The name of the field to check
   * @returns True if the field is a default field
   */
  private isPrimitiveField(fieldName: string): boolean {
    return PRIMITIVE_FIELDS.includes(fieldName);
  }

  /**
   * Creates a new PropertyDetail object
   * @param value The value for the new PropertyDetail
   * @returns A new PropertyDetail object
   */
  private createNewPropertyDetail(value: any, isManuallyEdited: boolean, propertyType: PropertyType): PropertyDetail {
    return {
      value: value,
      originalValue: null,
      isManuallyEdited: isManuallyEdited,
      quantityTakeoffId: null,
      annotationId: null,
      hasAnnotation: false,
      propertyType: propertyType,
    } as PropertyDetail;
  }

  /**
   * Handles parent item updates when an element property changes
   * @param parentId The ID of the parent item
   * @param propertyName The name of the property being updated
   * @param newValue The new value for the property
   * @param prevValue The previous value of the property
   * @returns The updated parent item or undefined if not applicable
   */
  private handleParentItemUpdate(
    parentId: string | undefined,
    propertyName: string,
    newValue: any,
    prevValue: number
  ): ConnectFileItem | undefined {
    if (!parentId || this.isPrimitiveField(propertyName)) {
      return undefined;
    }

    const parentItem = this.loadedItems.find((i) => i.id === parentId);
    if (parentItem) {
      this.updateParentItemOnElementUpdate(parentItem, propertyName, newValue, prevValue);
    }

    return parentItem;
  }

  private getPropertyTypeForItemElement(parentItem: ConnectFileItem, prop: string): PropertyType | undefined {
    // Find the ActivePropertiesInfo for the parent item's jobModelId
    const activePropsInfo = this.active3DPropertiesList.find((info) => info.jobModelId === parentItem.jobModelId);
    if (!activePropsInfo) return undefined;

    // Try to match by propertyName,pSetName format if prop contains a comma
    if (prop.includes(',')) {
      const [propertyName, pSetName] = prop.split(',');
      const psetDef = activePropsInfo.activeProperties.find(
        (def) => def.propertyName === propertyName && def.pSetName === pSetName
      );
      return psetDef?.propertyType;
    }

    // Otherwise, match by propertyName only
    const psetDef = activePropsInfo.activeProperties.find((def) => def.propertyName === prop);
    return psetDef?.propertyType;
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
    newValue: number | string,
    prevValue: number | string
  ): void {
    const propertyType = this.getPropertyTypeForItemElement(parentItem, prop);
    const isQuantitative =
      propertyType === PropertyType.LengthMeasure ||
      propertyType === PropertyType.AreaMeasure ||
      propertyType === PropertyType.VolumeMeasure ||
      prop === 'count';

    if (!parentItem[prop]) {
      parentItem[prop] = this.createNewPropertyDetail(newValue, false, propertyType);
      if (!isQuantitative) {
        this.aggregateDescriptiveProperty(parentItem, prop);
      }
      return;
    }

    if (isQuantitative) {
      this.aggregateQuantitativeProperty(parentItem, prop, newValue, prevValue);
    } else {
      this.aggregateDescriptiveProperty(parentItem, prop);
    }
  }

  /**
   * Handles update logic for quantitative properties (Length, Area, Volume, Count)
   */
  private aggregateQuantitativeProperty(
    parentItem: ConnectFileItem,
    prop: string,
    newValue: number | string,
    prevValue: number | string
  ): void {
    if (!parentItem[prop].isManuallyEdited) {
      parentItem[prop].originalValue = parentItem[prop].value;
      parentItem[prop].value = Number(parentItem[prop].value) + (Number(newValue) - Number(prevValue));
    } else {
      // Update Original value, if isManuallyEdited is true, so that the aggregated will be correct on reverting
      parentItem[prop].originalValue = Number(parentItem[prop].originalValue) + (Number(newValue) - Number(prevValue));
    }
  }

  /**
   * Handles update logic for descriptive properties (non-quantitative)
   */
  private aggregateDescriptiveProperty(parentItem: ConnectFileItem, prop: string): void {
    if (parentItem[prop].isManuallyEdited) {
      // Do nothing: parent value is fixed by manual edit
      return;
    }

    const childElementsOfParent = this.loadedElements.filter((e) => e.parentId === parentItem.id);
    if (!childElementsOfParent.length) {
      // No children to aggregate, do not update parent
      return;
    }
    // If any child is missing the property or has empty value, parent should be 'Varies'
    const childPropertyDetails = childElementsOfParent.map((child) => child[prop]);
    parentItem[prop].originalValue = parentItem[prop].value;
    // If there is more than one element, and any element is missing value, show 'Varies'
    if (
      childPropertyDetails.length > 1 &&
      childPropertyDetails.some(
        (element) => !element || element.value === undefined || element.value === null || element.value === ''
      )
    ) {
      parentItem[prop].value = this.varies;
      return;
    }
    // If only one child, show its value
    if (childPropertyDetails.length === 1) {
      parentItem[prop].value = childPropertyDetails[0]?.value ?? '';
      return;
    }
    // If all values are the same, show that firstvalue, else 'Varies'
    const firstVal = childPropertyDetails[0].value;
    const allSame = childPropertyDetails.every((v) => v.value === firstVal);
    parentItem[prop].value = allSame ? firstVal : this.varies;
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
