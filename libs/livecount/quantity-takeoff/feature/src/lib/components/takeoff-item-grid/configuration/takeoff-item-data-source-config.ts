import { Injectable } from '@angular/core';
import {
  QuantityTakeoffOPFSService,
  loadTakeoffManager,
  takeoffManagerLoadedSuccess,
  QuantityTakeoffPartialState,
  ConnectFileItem,
  ChangeSetUpdateRequest,
  PRIMITIVE_FIELDS,
  getUnitForPropertyType,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Store } from '@ngrx/store';
import DataSource from 'devextreme/data/data_source';
import CustomStore from 'devextreme/data/custom_store';
import { LoadOptions } from 'devextreme/data';
import { ActivePropertiesInfo, PropertyType } from '@hcworkspace/livecount/models/model';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';

@Injectable({ providedIn: 'root' })
export class TakeoffItemDataSourceConfig {
  varies: string = 'Varies';
  itemsFileName = 'items.json';
  elementsFileName = 'elements.json';
  selectedEstimateMeasurementSystem: MeasurementSystem;
  private fieldsToProject: (keyof ConnectFileItem)[] = [];
  private active3DPropertiesList: ActivePropertiesInfo[] = [];

  constructor(
    private quantityTakeoffService: QuantityTakeoffService,
    private quantityTakeoffOPFSService: QuantityTakeoffOPFSService,
    private store: Store<QuantityTakeoffPartialState>,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade
  ) {
    // Initialization logic can go here if needed
  }

  getDataSourceConfiguration(selectedEstimateId: string, parentId?: string): DataSource {
    // Validate input to prevent unnecessary API calls
    if (!selectedEstimateId) {
      console.warn('getDataSourceConfiguration called without a valid estimate ID');
      return this.createEmptyDataSource();
    }

    return this.createDataSourceConfiguration(selectedEstimateId, parentId);
  }

  updateFieldsToProject = (fields: (keyof ConnectFileItem)[]) => {
    this.fieldsToProject = fields || [];
  };

  getFieldsToProject(): (keyof ConnectFileItem)[] | undefined {
    // If fieldsToProject is empty, return undefined
    return this.fieldsToProject.length > 0 ? this.fieldsToProject : undefined;
  }

  setActiveProperties(value: ActivePropertiesInfo[]) {
    this.active3DPropertiesList = value || [];
  }

  getActive3DPropertiesList(): ActivePropertiesInfo[] {
    return this.active3DPropertiesList;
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
      onChanged: () => this.store.dispatch(takeoffManagerLoadedSuccess()),
      store: new CustomStore({
        key: 'id',
        load: (loadOptions: LoadOptions | undefined) => this.loadTakeoffData(selectedEstimateId, parentId, loadOptions),
        update: (key, values) => this.handleGridUpdate(selectedEstimateId, parentId, key, values),
        remove: (key) => this.handleGridDelete(key, selectedEstimateId),
        onRemoving: () => this.store.dispatch(loadTakeoffManager()),
        onRemoved: () => this.store.dispatch(takeoffManagerLoadedSuccess()),
      }),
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
    parentId?: string,
    loadOptions?: any
  ): Promise<{ data: ConnectFileItem[]; totalCount: number }> {
    const fieldsToLoad = this.getFieldsToProject();

    // Select the appropriate data source based on whether we're loading
    // parent items or child elements
    const dataObservable = parentId
      ? this.quantityTakeoffOPFSService.loadEstimateElements(selectedEstimateId, parentId, fieldsToLoad)
      : this.quantityTakeoffOPFSService.loadEstimateItems(selectedEstimateId, fieldsToLoad);

    // Convert observable to promise and handle results
    return firstValueFrom(dataObservable)
      .then((items) => {
        // Apply filtering if requested
        items = this.applyFilteringAndSorting(items, loadOptions);
        return {
          data: items,
          totalCount: items.length,
        };
      })
      .catch((error) => {
        console.error(`Failed to load takeoff items for estimate ${selectedEstimateId}:`, error);
        return { data: [], totalCount: 0 }; // Return properly structured empty result
      });
  }

  private applyFilteringAndSorting(items: any[], loadOptions: any): any[] {
    let result = items;
    if (loadOptions && loadOptions.filter) {
      result = this.applyFiltering(result, loadOptions.filter);
    }
    if (loadOptions && Array.isArray(loadOptions.sort) && loadOptions.sort.length > 0) {
      result = this.applySorting(result, loadOptions.sort);
    }
    return result;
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
   * Handles grid item deletion by removing from OPFS and updating local state
   * @param key The ID of the item to delete
   * @param selectedEstimateId The ID of the currently selected estimate
   * @returns Promise that resolves when deletion is complete
   */
  private async handleGridDelete(key: string, selectedEstimateId: string): Promise<void> {
    try {
      // Try to find the item in items.json or elements.json
      const item =
        (await this.getItemFromOPFS(key, this.itemsFileName)) ||
        (await this.getItemFromOPFS(key, this.elementsFileName));

      if (!item) {
        console.warn(`Item with key ${key} not found for deletion`);
        return;
      }

      //Delete the item or element based on its parentId
      const deleteSuccessful = item.parentId
        ? await this.deleteTakeoffElement(item.id)
        : await this.deleteTakeoffItem(item.id);

      if (deleteSuccessful) {
        this.quantityTakeoffManagerFacade.deleteQuantityTakeoffItem({
          id: item.id,
          estimateId: selectedEstimateId,
          parentId: item.parentId,
          isDeleted: true,
        });
        console.log(`Successfully deleted item/element with ID: ${item.id}`);
      } else {
        console.error(`Failed to delete item/element with ID: ${item.id}`);
      }
    } catch (error) {
      console.error('Error during grid item deletion:', error);
      throw error;
    }
  }

  private async deleteTakeoffElement(elementId: string): Promise<boolean> {
    return await this.quantityTakeoffOPFSService.deleteQuantityTakeoffElement(elementId);
  }

  private async deleteTakeoffItem(itemId: string): Promise<boolean> {
    console.log(`Deleting item with ID: ${itemId} and its elements`);

    // Delete the parent item first
    const itemDeleted = await this.quantityTakeoffOPFSService.deleteQuantityTakeoffItem(itemId);
    if (!itemDeleted) {
      console.error(`Failed to delete item with ID: ${itemId}`);
      return false;
    }

    // Delete all child elements associated with this item
    const elementsDeleted = await this.quantityTakeoffOPFSService.deleteQuantityTakeoffElementByParentId(itemId);
    if (!elementsDeleted) {
      console.error(`Failed to delete child elements for item ${itemId}`);
      return false;
    }

    return true;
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

    const item = await this.getItemFromOPFS(key, parentId ? this.elementsFileName : this.itemsFileName);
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
    let updateSuccess = await this.updateEstimateItemOrElementOnOPFS(
      selectedEstimateId,
      item,
      propertyUpdated,
      parentId ? true : false
    );
    if (!updateSuccess) {
      console.error(`Failed to update item with ID: ${key}`);
      return false;
    }
    if (parentId) {
      // Handle parent item updates if needed
      return await this.handleParentItemUpdate(selectedEstimateId, parentId, propertyUpdated, newValue, prevValue);
    }

    // Persist the update
    return updateSuccess;
  }

  /**
   * get the item to be updated in the appropriate array (items or elements)
   * @param key The ID of the item to find
   * @param parentId Optional parent ID indicating whether to look in elements or items
   * @param selectedEstimateId The ID of the currently selected estimate
   * @returns The found item or undefined if not found
   */
  private async getItemFromOPFS(key: string, fileName: string): Promise<ConnectFileItem | undefined> {
    return await firstValueFrom(this.quantityTakeoffOPFSService.getEstimateItemOrElementById(key, fileName));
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
          existingProperty.isManuallyEdited = true;
        }
        existingProperty.value = newValue;
      }
      item[propertyName] = existingProperty;
    }
    // Create new PropertyDetail for custom properties
    else if (!existingProperty && !this.isPrimitiveField(propertyName)) {
      const propertyType = this.getPropertyTypeForItemProperty(item, propertyName);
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
    const unit = getUnitForPropertyType(
      propertyType,
      this.selectedEstimateMeasurementSystem === MeasurementSystem.MetricScale
    );
    return {
      value,
      originalValue: null,
      isManuallyEdited,
      quantityTakeoffId: null,
      annotationId: null,
      hasAnnotation: false,
      propertyType,
      unit,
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
  private async handleParentItemUpdate(
    selectedEstimateId: string,
    parentId: string | undefined,
    propertyName: string,
    newValue: any,
    prevValue: number
  ): Promise<boolean> {
    if (!parentId || this.isPrimitiveField(propertyName)) {
      return false;
    }

    const parentItem = await this.getItemFromOPFS(parentId, this.itemsFileName);
    if (parentItem) {
      this.updateParentItemOnElementUpdate(selectedEstimateId, parentItem, propertyName, newValue, prevValue);
      return await this.updateEstimateItemOrElementOnOPFS(selectedEstimateId, parentItem, propertyName, false);
    }

    return false;
  }

  private getPropertyTypeForItemProperty(item: ConnectFileItem, propKey: string): PropertyType | undefined {
    // Find the ActivePropertiesInfo for the parent item's jobModelId
    const activePropsInfo = this.active3DPropertiesList.find((info) => info.jobModelId === item.jobModelId);
    if (!activePropsInfo) return undefined;

    // Try to match by propertyName,pSetName format if prop contains a comma
    if (propKey.includes(',')) {
      const [propertyName, pSetName] = propKey.split(',');
      const psetDef = activePropsInfo.activeProperties.find(
        (def) => def.propertyName === propertyName && def.pSetName === pSetName
      );
      return psetDef?.propertyType;
    }
  }
  /**
   * Updates the parent item when an element is updated
   * @param parentItem The parent item to update
   * @param prop The property being updated
   * @param newValue The new value for the property
   * @param prevValue The previous value of the property
   */
  private async updateParentItemOnElementUpdate(
    selectedEstimateId: string,
    parentItem: ConnectFileItem | undefined,
    prop: string,
    newValue: number | string,
    prevValue: number | string
  ): Promise<void> {
    const propertyType = this.getPropertyTypeForItemProperty(parentItem, prop);
    const isQuantitative =
      propertyType === PropertyType.LengthMeasure ||
      propertyType === PropertyType.AreaMeasure ||
      propertyType === PropertyType.VolumeMeasure ||
      prop === 'count';

    // Branch 1: Property does not exist
    if (!parentItem[prop]) {
      parentItem[prop] = this.createNewPropertyDetail(newValue, false, propertyType);
      if (!isQuantitative) {
        await this.updateDescriptiveProperty(selectedEstimateId, parentItem, prop);
      }
      return;
    }

    // Branch 2: Property exists and is NOT manually edited
    else if (!parentItem[prop].isManuallyEdited) {
      if (isQuantitative) {
        parentItem[prop].originalValue = parentItem[prop].value;
        parentItem[prop].value = Number(parentItem[prop].value) + (Number(newValue) - Number(prevValue));
      } else {
        await this.updateDescriptiveProperty(selectedEstimateId, parentItem, prop);
      }
      // No further action needed
      return;
    }

    // Branch 3: Property exists and IS manually edited
    else {
      if (isQuantitative) {
        // For quantitative, update originalValue for revert logic
        parentItem[prop].originalValue =
          Number(parentItem[prop].originalValue) + (Number(newValue) - Number(prevValue));
      } else {
        // Do nothing: parent value is fixed by manual edit
        return;
      }
    }
  }

  /**
   * Handles update logic for descriptive properties (non-quantitative)
   */
  private async updateDescriptiveProperty(
    selectedEstimateId: string,
    parentItem: ConnectFileItem,
    prop: string
  ): Promise<void> {
    const fieldsToLoad = this.getFieldsToProject();

    const childElementsOfParent = await firstValueFrom(
      this.quantityTakeoffOPFSService.loadEstimateElements(selectedEstimateId, parentItem.id, fieldsToLoad)
    );
    if (!childElementsOfParent.length) {
      // No children to aggregate, do not update parent
      return;
    }

    parentItem[prop].originalValue = parentItem[prop].value;

    const childPropertyValues = childElementsOfParent.map((child) => child[prop]?.value);

    // Determine the new value for the parent property.
    const firstVal = childPropertyValues[0];
    const allSame = childPropertyValues.every((v) => v === firstVal);

    let newParentValue: string | null | undefined = allSame ? firstVal : this.varies;

    // Ensure the value is a string, defaulting to empty if newParentValue is null/undefined
    parentItem[prop].value = newParentValue ?? '';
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
    isElementUpdate: boolean
  ): Promise<boolean> {
    // Persist the update
    if (isElementUpdate) {
      return await this.quantityTakeoffOPFSService.updateEstimateElement(
        selectedEstimateId,
        item.id,
        propertyUpdated,
        item[propertyUpdated]
      );
    } else {
      return await this.quantityTakeoffOPFSService.updateEstimateItem(
        selectedEstimateId,
        item.id,
        propertyUpdated,
        item[propertyUpdated]
      );
    }
  }

  private applySorting(items: any[], sortOptions: any[]): any[] {
    if (!Array.isArray(items) || !Array.isArray(sortOptions) || sortOptions.length === 0) {
      return items;
    }
    return [...items].sort((a, b) => {
      for (const sort of sortOptions) {
        let aValue = this.getNestedValue(a, sort.selector);
        let bValue = this.getNestedValue(b, sort.selector);

        const undefResult = this.compareUndefinedForSort(aValue, bValue, sort.desc);
        if (undefResult !== undefined) return undefResult;

        if (aValue < bValue) return sort.desc ? 1 : -1;
        if (aValue > bValue) return sort.desc ? -1 : 1;
      }
      return 0;
    });
  }

  /**
   * Determines sort order when one or both values are undefined.
   * Returns -1 or 1 to place undefined values at the start (asc) or end (desc) of the sorted array.
   * Returns undefined if both are defined or both are undefined.
   */
  private compareUndefinedForSort(aValue: any, bValue: any, isDescending: boolean): number | undefined {
    const aIsUndefined = aValue === undefined;
    const bIsUndefined = bValue === undefined;
    // Ascending: undefined (empty) cells first; Descending: undefined cells last
    if (aIsUndefined && !bIsUndefined) return isDescending ? 1 : -1;
    if (!aIsUndefined && bIsUndefined) return isDescending ? -1 : 1;
    return undefined;
  }

  /**
   * Applies DevExtreme-style filtering to an array of items.
   * Supports simple and compound (AND/OR) filters.
   */
  private applyFiltering(items: any[], filter: any): any[] {
    if (!Array.isArray(items) || !filter) {
      return items;
    }
    // Recursively evaluate filter expressions
    const evaluate = (item: any, filterExpr: any): boolean => {
      if (Array.isArray(filterExpr[0])) {
        return this.evaluateCompoundFilter(item, filterExpr, evaluate);
      } else if (typeof filterExpr[0] === 'string') {
        return this.evaluateSimpleFilter(item, filterExpr);
      }
      return false;
    };
    return items.filter((item) => evaluate(item, filter));
  }

  /**
   * Evaluates a compound filter expression with short-circuit logic.
   */
  private evaluateCompoundFilter(
    item: any,
    filterExpr: any,
    evaluate: (item: any, filterExpr: any) => boolean
  ): boolean {
    let result = evaluate(item, filterExpr[0]);
    for (let i = 1; i < filterExpr.length; i += 2) {
      const operator = filterExpr[i];
      // Short-circuit: skip evaluation if result is already false for 'and', or true for 'or'
      if ((operator === 'and' && !result) || (operator === 'or' && result)) {
        break;
      }
      const next = evaluate(item, filterExpr[i + 1]);
      if (operator === 'and') result = result && next;
      else if (operator === 'or') result = result || next;
    }
    return result;
  }

  /**
   * Evaluates a simple filter expression (non-compound).
   * Routes to specialized methods based on operator type
   */
  private evaluateSimpleFilter(item: any, filterExpr: any): boolean {
    // Simple filter: [field, operator, value]
    const [field, operator, value] = filterExpr;
    const itemValue = this.getNestedValue(item, field);

    // Route to appropriate comparison handler
    if (this.isNumericComparisonOperator(operator)) {
      return this.evaluateNumericComparison(itemValue, operator, value);
    } else if (this.isStringComparisonOperator(operator)) {
      return this.evaluateStringComparison(itemValue, operator, value);
    }

    return false;
  }

  /**
   * Determines if an operator is for numeric comparison
   */
  private isNumericComparisonOperator(operator: string): boolean {
    return ['=', '<>', '>', '>=', '<', '<='].includes(operator);
  }

  /**
   * Determines if an operator is for string comparison
   */
  private isStringComparisonOperator(operator: string): boolean {
    return ['contains', 'notcontains', 'startswith', 'endswith'].includes(operator);
  }

  /**
   * Evaluates numeric comparison operations
   */
  private evaluateNumericComparison(itemValue: any, operator: string, value: any): boolean {
    switch (operator) {
      case '=':
        return itemValue === value;
      case '<>':
        return itemValue !== value;
      case '>':
        return itemValue > value;
      case '>=':
        return itemValue >= value;
      case '<':
        return itemValue < value;
      case '<=':
        return itemValue <= value;
      default:
        return false;
    }
  }

  /**
   * Evaluates string comparison operations
   * All string comparisons are case-insensitive
   */
  private evaluateStringComparison(itemValue: any, operator: string, value: any): boolean {
    // Handle null itemValue
    if (itemValue == null) {
      return false;
    }

    if (value == null || value === '') {
      return operator === 'notcontains' ? false : true;
    }

    // Convert to lowercase strings for case-insensitive comparison
    const stringItemValue = String(itemValue).toLowerCase();
    const stringValue = String(value).toLowerCase();

    switch (operator) {
      case 'contains':
        return stringItemValue.includes(stringValue);
      case 'notcontains':
        return !stringItemValue.includes(stringValue);
      case 'startswith':
        return stringItemValue.startsWith(stringValue);
      case 'endswith':
        return stringItemValue.endsWith(stringValue);
      default:
        return false;
    }
  }

  /**
   * Gets a nested value from an object using a dot-notation selector path
   * @param obj The object to extract the value from
   * @param selector The dot-notation path to the property
   * @returns The value at the specified path or undefined if not found
   */
  private getNestedValue(obj: any, selector: string): any {
    if (!obj || !selector) return undefined;
    return selector.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), obj);
  }
}
