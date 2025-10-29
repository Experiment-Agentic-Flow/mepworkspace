import { Injectable } from '@angular/core';
import {
  QuantityTakeoffOPFSService,
  takeoffManagerLoadedSuccess,
  QuantityTakeoffPartialState,
  ConnectFileItem,
  ChangeSetUpdateRequest,
  PRIMITIVE_FIELDS,
  getUnitForPropertyType,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
  DEFAULT_CONNECT_FILE_ITEM_FIELDS,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Store } from '@ngrx/store';
import DataSource from 'devextreme/data/data_source';
import CustomStore from 'devextreme/data/custom_store';
import { Model3D, PropertyType } from '@hcworkspace/livecount/models/model';
import { filter, firstValueFrom, lastValueFrom, Subject, takeUntil } from 'rxjs';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { PropertyResetRequest } from '@hcworkspace/livecount/quantity-takeoff/model';
@Injectable({ providedIn: 'root' })
export class TakeoffItemDataSourceConfig {
  varies: string = 'Varies';
  selectedEstimateMeasurementSystem: MeasurementSystem;
  private fieldsToProject: (keyof ConnectFileItem)[] = [];
  private modelsList: Model3D[] = [];
  private unsubscribe$ = new Subject<void>();
  private selectedEstimateId: string;
  private cellDataToRestore: PropertyResetRequest = null;
  private selectedRowItem: ConnectFileItem | null = null;

  constructor(
    private quantityTakeoffService: QuantityTakeoffService,
    private quantityTakeoffOPFSService: QuantityTakeoffOPFSService,
    private store: Store<QuantityTakeoffPartialState>,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private modelsApi: ModelsApi,
    private estimatesApi: EstimatesApi
  ) {
    this.quantityTakeoffManagerFacade.getFieldsToProject$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((fields) => !!fields)
      )
      .subscribe((fields) => {
        this.fieldsToProject = fields;
      });

    this.modelsApi.models$.pipe(takeUntil(this.unsubscribe$)).subscribe((models) => {
      this.modelsList = models || [];
    });

    this.estimatesApi.selectedEstimate$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimate) => {
      if (selectedEstimate) {
        this.selectedEstimateId = selectedEstimate.id;
        this.selectedEstimateMeasurementSystem = selectedEstimate.measurementSystem;
      }
    });

    this.quantityTakeoffManagerFacade.getPropertyCellDataToReset$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((cellData) => !!cellData) // Only proceed if cellData is truthy
      )
      .subscribe((cellData) => {
        this.cellDataToRestore = cellData;
        this.removePropertyChangeset(cellData);
      });

    this.quantityTakeoffManagerFacade.isPropertyChangesetRemoved$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isResetted) => {
        if (isResetted && this.cellDataToRestore) {
          this.resetCellDataInOPFS(this.cellDataToRestore);
          this.cellDataToRestore = null; //clear after use
        } else {
          console.error('Failed to reset the data for field');
          return;
        }
    });

    this.quantityTakeoffManagerFacade.selectedRowItem$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(item => !!item)
      )
      .subscribe(item => {
        this.selectedRowItem = item;
        });
  }

  getDataSourceConfiguration(parentId?: string): DataSource {
    // Validate input to prevent unnecessary API calls
    if (!this.selectedEstimateId) {
      console.warn('getDataSourceConfiguration called without a valid estimate ID');
      return this.createEmptyDataSource();
    }

    return this.createDataSourceConfiguration(parentId);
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
   * Creates a fully configured DataSource for takeoff items or elements.
   * @param parentId Optional parent ID to load child elements instead of parent items.
   * If provided, the DataSource will load elements associated with the specified parent ID.
   * @returns Configured DataSource instance.
   */
  private createDataSourceConfiguration(parentId?: string): DataSource {
    return new DataSource({
      onChanged: () => this.store.dispatch(takeoffManagerLoadedSuccess()),
      store: new CustomStore({
        key: 'id',
        load: () => this.loadTakeoffData(parentId),
        update: (key, values) => this.handleGridUpdate(parentId, key, values),
        remove: (key) => this.handleGridDelete(key),
      }),
    });
  }

  /**
   * Loads takeoff data (items or elements) from OPFS
   * @param parentId Optional parent ID to load child elements instead of parent items.
   * If provided, the DataSource will load elements associated with the specified parent ID.
   * @returns Promise with loaded data
   */
  private loadTakeoffData(parentId?: string): Promise<{ data: ConnectFileItem[]; totalCount: number }> {
    const fieldsToLoad = this.fieldsToProject ?? DEFAULT_CONNECT_FILE_ITEM_FIELDS;

    // If parentId is provided, load elements; otherwise, load items
    const dataObservable = parentId
      ? this.quantityTakeoffOPFSService.loadEstimateElementsByParentId(parentId, fieldsToLoad)
      : this.quantityTakeoffOPFSService.loadEstimateItems(fieldsToLoad);

    // Convert observable to promise and handle results
    return firstValueFrom(dataObservable)
      .then((items) => {
        return {
          data: items,
          totalCount: items.length,
        };
      })
      .catch((error) => {
        console.error(`Failed to load takeoff items for estimate ${this.selectedEstimateId}:`, error);
        return { data: [], totalCount: 0 }; // Return properly structured empty result
      });
  }

  /**
   * Handles grid updates by creating a ChangeSetUpdateRequest and applying the update.
   * Dispatches the update to the QuantityTakeoffService, then updates the item or element in OPFS.
   * If updating an element, also updates the parent item as needed.
   * @param parentId Parent ID if updating an element
   * @param key The ID of the item or element being updated
   * @param values The property values to update
   * @returns Promise resolving to true if update was successful, false otherwise
   */
  private async handleGridUpdate(parentId: string, key: string, values: any): Promise<boolean> {
    const updatedProperty = Object.keys(values)[0];
    if (!updatedProperty) {
      console.warn('No valid property to update');
      return Promise.resolve(false);
    }

    const updateRequest = this.createChangeSetRequest(key, parentId, updatedProperty, values);

    return lastValueFrom(this.quantityTakeoffService.updateTakeoffItem(updateRequest)).then(async (response) => {
      if (response) {
        return await this.applyItemUpdate(parentId, key, values);
      } else {
        throw new Error('Update failed');
      }
    });
  }

  /**
   * Handles deletion of a grid item by removing it from OPFS storage and updating the local state.
   * @param key The unique identifier of the item or element to delete
   * @returns Promise that resolves when the deletion process is complete
   */
  private async handleGridDelete(key: string): Promise<void> {
    try {// Use selectedRowItem to determine if this is an element and get its parentId
      const isSelectedItem = this.selectedRowItem?.id === key;
      const parentId = isSelectedItem ? this.selectedRowItem?.parentId : undefined;
      
      // Try to get the item first - if parentId is provided, we can efficiently look up elements directly
      let item = parentId 
        ? await this.getElementFromOPFS(key, parentId)
        : await this.getItemFromOPFS(key);

      if (!item) {
        console.warn(`Item with key ${key} not found for deletion`);
        return;
      }

      // If the item has a parentId, deletes the element; otherwise, deletes the item
      const deleteSuccessful = item.parentId
        ? await this.deleteTakeoffElement(item)
        : await this.deleteTakeoffItem(item.id);

      if (deleteSuccessful) {
        this.quantityTakeoffManagerFacade.deleteQuantityTakeoffItem({
          id: item.id,
          estimateId: this.selectedEstimateId,
          parentId: item.parentId,
          isDeleted: true,
        });
      } else {
        console.error(`Failed to delete item/element with ID: ${item.id}`);
      }
    } catch (error) {
      console.error('Error during grid item deletion:', error);
      throw error;
    }
  }

  /**
   * Deletes a takeoff element by its ID
   * @param element The element to delete
   * @returns Promise resolving to deletion success
   */
  private async deleteTakeoffElement(element: ConnectFileItem): Promise<boolean> {
    try {
      // Get the parent ID for potential parent updates
      const parentId = element.parentId;
      
      if (!parentId) {
        console.error(`Cannot delete element with ID: ${element.id} - missing parentId`);
        return false;
      }

      // Delete the element first
      const success = await this.quantityTakeoffOPFSService.deleteEstimateElement(element.id, parentId);
      if (!success) {
        console.error(`Failed to delete element with ID: ${element.id}`);
        return false;
      }

      // Always update the parent item after element deletion if a parentId exists
      await this.updateParentAfterElementDeletion(parentId);

      return true;
    } catch (error) {
      console.error('Error deleting takeoff element:', error);
      return false;
    }
  }

  /**
   * Updates a parent item after an element is deleted
   * @param parentId The ID of the parent item
   */
  private async updateParentAfterElementDeletion(parentId: string): Promise<void> {
    try {
      // Get the parent item
      const parentItem = await this.getItemFromOPFS(parentId);
      if (!parentItem) {
        console.warn(`Parent item ${parentId} not found for updating after element deletion`);
        return;
      }

      // Get all remaining child elements
      const childElements = await firstValueFrom(
        this.quantityTakeoffOPFSService.loadEstimateElementsByParentId(parentId)
      );

      // Use the data processor worker to recompute item properties from remaining elements
      const recomputedValues = await firstValueFrom(
        this.quantityTakeoffOPFSService.recomputeItemProperties(childElements)
      );

      // Skip update if no recomputed values are available
      if (!recomputedValues?.propertyValues) {
        console.warn('No recomputed values available for updating parent item');
        return;
      }

      // Apply the recomputed values to the parent
      this.updateParentPropertiesWithRecomputedValues(parentItem, recomputedValues.propertyValues);

      // Replace the parent item with updated properties
      const replaceSuccess = await this.quantityTakeoffOPFSService.replaceEstimateItem(parentItem);

      if (!replaceSuccess) {
        console.error(`Failed to replace parent item ${parentId} during update after element deletion`);
      }
    } catch (error) {
      console.error('Error updating parent after element deletion:', error);
    }
  }

  /**
   * Deletes a takeoff item by its ID
   * @param itemId The ID of the item to delete
   * @returns Promise resolving to deletion success
   */
  private async deleteTakeoffItem(itemId: string): Promise<boolean> {
    // Delete the parent item first
    const itemDeleted = await this.quantityTakeoffOPFSService.deleteEstimateItem(itemId);
    if (!itemDeleted) {
      return false;
    }

    // Delete all child elements associated with this item
    // Use the deleteElementsByParentId method which will remove the entire elements file
    const elementsDeleted = await this.quantityTakeoffOPFSService.deleteElementsByParentId(itemId);
    if (!elementsDeleted) {
      console.warn(`Failed to delete elements for parent ${itemId}, but parent was deleted successfully`);
      return false;
    }

    return true;
  }
  /**
   * Creates a ChangeSetUpdateRequest from grid update parameters
   * @param itemId The ID of the item being updated
   * @param parentId Parent ID of the item if updating an element
   * @param propertyName The name of the property being updated
   * @param values The values containing the update
   * @returns ChangeSetUpdateRequest for the update operation
   */
  private createChangeSetRequest(
    itemId: string,
    parentId: string,
    propertyName: string,
    values: any
  ): ChangeSetUpdateRequest {
    const rawValue = values[propertyName];
    const propertyValue = rawValue && typeof rawValue === 'object' && 'value' in rawValue ? rawValue.value : rawValue;
    const serializedValue = typeof propertyValue === 'string' ? propertyValue : JSON.stringify(propertyValue);

    return {
      id: itemId,
      estimateId: this.selectedEstimateId,
      parentId: parentId ?? null,
      changeset: {
        fieldName: propertyName,
        value: serializedValue,
      },
    };
  }

  /**
   * Handles the update of a takeoff item or element
   * @param parentId Parent ID of the item if updating an element
   * @param key The unique identifier of the item to update
   * @param values The new values to apply to the item
   * @returns Promise resolving to true if update was successful, false otherwise
   */
  private async applyItemUpdate(
    parentId: string,
    key: string,
    values: Record<string, { value: any } | string>
  ): Promise<boolean> {
    // Find the item to update
    const item = parentId 
      ? await this.getElementFromOPFS(key, parentId) 
      : await this.getItemFromOPFS(key);
    if (!item) {
      return false;
    }
    const propertyUpdated = Object.keys(values)[0];
    if (!propertyUpdated) {
      return false;
    }

    // Extract property values
    const newValue = this.extractNewValue(values[propertyUpdated]);

    // Handle primitive fields directly
    if (PRIMITIVE_FIELDS.includes(propertyUpdated)) {
      item[propertyUpdated] = newValue; // Directly set primitive field
      return this.updateEstimateItemOrElementOnOPFS(item, propertyUpdated, !!parentId); // Update the item or element based on parentId
    }

    // If the property is not primitive, we need to handle it as a PropertyDetail
    return this.handleNonPrimitiveUpdate(item, propertyUpdated, newValue, parentId);
  }

  private async handleNonPrimitiveUpdate(
    item: ConnectFileItem,
    propertyUpdated: string,
    newValue: any,
    parentId?: string
  ): Promise<boolean> {
    // Apply the update to the item
    const prevValue = this.updateItemProperty(item, propertyUpdated, item[propertyUpdated], newValue);
    const updateSuccess = await this.updateEstimateItemOrElementOnOPFS(item, propertyUpdated, !!parentId);
    if (!updateSuccess) {
      console.error(`Failed to update item with ID: ${item.id}`);
      return false;
    }
    if (parentId) {
      // Handle parent item updates if needed
      return await this.handleParentItemUpdate(parentId, propertyUpdated, newValue, prevValue);
    }
    return updateSuccess;
  }

  /**
   * Retrieves an estimate item by its unique key from OPFS
   * @param key The ID of the item to find
   * @returns The found item or undefined if not found
   */
  private async getItemFromOPFS(key: string): Promise<ConnectFileItem | undefined> {
    return await this.quantityTakeoffOPFSService.getEstimateItemById(key);
  }

  /**
   * Retrieves an estimate element by its unique key from OPFS
   * @param key The ID of the item to find
   * @param parentId Parent ID for element retrieval
   * @returns The found item or undefined if not found
   */
  private async getElementFromOPFS(key: string, parentId: string): Promise<ConnectFileItem | undefined> {
    if (!parentId) {
      throw new Error(`ParentId is required when fetching element ${key}`);
    }
    return await this.quantityTakeoffOPFSService.getEstimateElementById(key, parentId);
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
   * @param isManuallyEdited Whether the property is manually edited
   * @param propertyType The type of the property (e.g., LengthMeasure, AreaMeasure, etc.)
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
   * @returns Promise resolving to true if the parent item was updated successfully, false otherwise
   */
  private async handleParentItemUpdate(
    parentId: string | undefined,
    propertyName: string,
    newValue: any,
    prevValue: number
  ): Promise<boolean> {
    if (!parentId || this.isPrimitiveField(propertyName)) {
      return false;
    }

    const parentItem = await this.getItemFromOPFS(parentId);
    if (parentItem) {
      await this.updateParentItemOnElementUpdate(parentItem, propertyName, newValue, prevValue);
      return await this.updateEstimateItemOrElementOnOPFS(parentItem, propertyName, false);
    }

    return false;
  }

  private getPropertyTypeForItemProperty(item: ConnectFileItem, propKey: string): PropertyType | undefined {
    // Find the ActivePropertiesInfo for the parent item's jobModelId
    const activePropsInfo = this.modelsList.find((info) => info.id === item?.jobModelId);
    if (!activePropsInfo) return undefined;

    // Handle potential suffix in propKey based on jobModelId
    const suffix = `_${item?.jobModelId}`;

    // Strip suffix if present
    const strippedPropKey = propKey.endsWith(suffix) ? propKey.split(suffix)[0] : propKey;

    // Try to match by propertyName,pSetName format if prop contains a comma
    if (strippedPropKey.includes(',')) {
      const [propertyName, pSetName] = strippedPropKey.split(',');
      const psetDef = activePropsInfo.activeProperties.find(
        (def) => def.propertyName === propertyName && def.pSetName === pSetName
      );
      return psetDef?.propertyType;
    }
  }

  /**
   * Determines if a property is quantitative (numeric) based on its type
   * @param propertyType The property type to check
   * @param propertyName The name of the property
   * @returns True if the property is quantitative, false otherwise
   */
  isQuantitativeProperty(propertyType: PropertyType, propertyName: string): boolean {
    // Check the property type
    return (
      propertyType === PropertyType.LengthMeasure ||
      propertyType === PropertyType.AreaMeasure ||
      propertyType === PropertyType.VolumeMeasure ||
      propertyName === 'count'
    );
  }
  /**
   * Updates the parent item when an element is updated
   * @param parentItem The parent item to update
   * @param prop The property being updated
   * @param newValue The new value for the property
   * @param prevValue The previous value of the property
   */
  private async updateParentItemOnElementUpdate(
    parentItem: ConnectFileItem | undefined,
    prop: string,
    newValue: number | string,
    prevValue: number | string
  ): Promise<void> {
    const propertyType = this.getPropertyTypeForItemProperty(parentItem, prop);
    const isQuantitative = this.isQuantitativeProperty(propertyType, prop);

    // Branch 1: Property does not exist
    if (!parentItem[prop]) {
      parentItem[prop] = this.createNewPropertyDetail(newValue, false, propertyType);
      if (!isQuantitative) {
        await this.updateDescriptiveProperty(parentItem, prop);
      }
      return;
    }

    // Branch 2: Property exists and is not manually edited
    else if (!parentItem[prop].isManuallyEdited) {
      if (isQuantitative) {
        parentItem[prop].originalValue = parentItem[prop].value;
        parentItem[prop].value = Number(parentItem[prop].value) + (Number(newValue) - Number(prevValue));
      } else {
        await this.updateDescriptiveProperty(parentItem, prop);
      }
      // No further action needed
      return;
    }

    // Branch 3: Property exists and is manually edited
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
  private async updateDescriptiveProperty(parentItem: ConnectFileItem, prop: string): Promise<void> {
    const newParentValue: string | null | undefined = await this.resolveDescriptiveParentPropertyValueFromChildren(
      parentItem,
      prop
    );
    if (newParentValue === undefined) {
      // No change needed if undefined
      return;
    }
    parentItem[prop].originalValue = parentItem[prop].value;
    // Ensure the value is a string, defaulting to empty if newParentValue is null/undefined
    parentItem[prop].value = newParentValue ?? '';
  }

  private async resolveDescriptiveParentPropertyValueFromChildren(
    parentItem: ConnectFileItem,
    prop: string
  ): Promise<string | null | undefined> {
    const childElementsOfParent = await firstValueFrom(
      this.quantityTakeoffOPFSService.loadEstimateElementsByParentId(parentItem.id, this.fieldsToProject)
    );
    if (!childElementsOfParent.length) {
      // No children to aggregate, do not update parent
      return;
    }
    const childPropertyValues = childElementsOfParent.map((child) => child[prop]?.value);
    // Determine the new value for the parent property.
    const firstVal = childPropertyValues[0];
    const allSame = childPropertyValues.every((v) => v === firstVal);

    return allSame ? firstVal : this.varies;
  }

  /**
   * Updates an estimate item or element on OPFS
   * @param item The item to update
   * @param propertyUpdated The property being updated
   * @param isElementUpdate Whether the update is for an element (true) or an item (false)
   * @remarks This method persists the update to OPFS and handles itemType changes if applicable
   * @returns Promise resolving to true if update was successful, false otherwise
   */
  private async updateEstimateItemOrElementOnOPFS(
    item: ConnectFileItem,
    propertyUpdated: string,
    isElementUpdate: boolean
  ): Promise<boolean> {
    // Persist the update
    if (isElementUpdate) {
      // When updating an element, we need the parentId
      if (!item.parentId) {
        console.error(`Cannot update element with ID: ${item.id} - missing parentId`);
        return false;
      }
      return await this.quantityTakeoffOPFSService.updateEstimateElement(
        item.id,
        item.parentId,
        propertyUpdated,
        item[propertyUpdated]
      );
    } else {
      const result = await this.quantityTakeoffOPFSService.updateEstimateItem(
        item.id,
        propertyUpdated,
        item[propertyUpdated]
      );
      // If this is an itemType update and the parent update was successful,
      // propagate the change to all child elements
      if (result && propertyUpdated === 'itemType') {
        const propagateResult = await this.quantityTakeoffOPFSService.updateEstimateElementOnItemTypeChange(
          item.id,
          propertyUpdated,
          item[propertyUpdated]
        );

        // Return true only if both operations succeeded
        return result && propagateResult;
      }
      // Default case: return the result for non-itemType updates
      return result;
    }
  }

  /**
   * Updates parent item properties with recomputed values from child elements
   * @param parentItem The parent item to update
   * @param recomputedValues The recomputed property values from child elements
   */
  private updateParentPropertiesWithRecomputedValues(
    parentItem: ConnectFileItem,
    recomputedValues: { [key: string]: string | number }
  ): void {
    // Create a Map for constant-time property lookups
    const keys = Object.keys(recomputedValues);

    // Process only keys that exist in the parent item
    for (const key of keys) {
      if (!(key in parentItem)) continue;

      const parentProp = parentItem[key];
      const recomputedValue = recomputedValues[key];

      // Handle PropertyDetail objects
      if (this.isPropertyDetail(parentProp)) {
        if (parentProp.isManuallyEdited) {
          // For manually edited properties, only update originalValue
          parentProp.originalValue = recomputedValue;
        } else {
          // For auto-calculated properties, update the value directly
          parentProp.value = recomputedValue;
        }
      } else {
        // For primitive fields, set the value directly
        parentItem[key] = recomputedValue;
      }
    }
  }

  private removePropertyChangeset(propertyResetRequest: PropertyResetRequest): void {
    const takeoffEntry = propertyResetRequest.takeoffData;

    const removeChangesetRequest: ChangeSetUpdateRequest = {
      id: takeoffEntry.id,
      estimateId: this.selectedEstimateId,
      parentId: takeoffEntry.parentId ?? null,
      changeset: {
        fieldName: propertyResetRequest.fieldName,
        value: null,
      },
    };

    // Dispatch the action to reset the quantity
    this.quantityTakeoffManagerFacade.removePropertyChangeset(removeChangesetRequest);
  }

  private async resetCellDataInOPFS(propertyCellDataToReset: PropertyResetRequest): Promise<void> {
    const fieldName = propertyCellDataToReset.fieldName;
    const takeoffEntry = { ...propertyCellDataToReset.takeoffData };
    const manuallyEditedValue = takeoffEntry[fieldName].value;
    const originalModelValue = takeoffEntry[fieldName].originalValue;
    // Now reset the property
    takeoffEntry[fieldName] = await this.resetTakeoffPropertyValue(takeoffEntry, fieldName);
    const resetSuccess = await this.updateEstimateItemOrElementOnOPFS(takeoffEntry, fieldName, !!takeoffEntry.parentId);
    if (!resetSuccess) {
      console.error(`Failed to reset the data for ${takeoffEntry.parentId ? 'element' : 'item'} field: ${fieldName}`);
      return;
    }

    // If it's an element, update its parent
    if (takeoffEntry.parentId) {
      await this.updateItemAfterElementReset(
        takeoffEntry.parentId,
        fieldName,
        originalModelValue,
        manuallyEditedValue
      );
    }

    return;
  }

  /**
   * Updates a parent item after an element property has been reset.
   * This function now correctly handles all edge cases by reusing the main update logic.
   * @param parentId The ID of the parent item
   * @param fieldName The name of the field that was reset
   * @param originalModelValue The new (restored) value of the element property
   * @param manuallyEditedValue The previous (manually edited) value of the element property
   */
  private async updateItemAfterElementReset(
    parentId: string,
    fieldName: string,
    originalModelValue: number | string,
    manuallyEditedValue: number | string
  ): Promise<void> {
    try {
      const parentItem = await this.getItemFromOPFS(parentId);
      if (!parentItem) {
        console.warn(`Parent item ${parentId} not found during element reset.`);
        return;
      }
      await this.updateParentItemOnElementUpdate(
        parentItem,
        fieldName,
        originalModelValue,
        manuallyEditedValue
      );

      await this.updateEstimateItemOrElementOnOPFS(
        parentItem,
        fieldName,
        false
      );
    } finally {
      this.quantityTakeoffManagerFacade.elementResetCompleted();
    }
  }

  private async resetTakeoffPropertyValue(takeoffEntry, fieldName) {
    const propertyDetail: PropertyDetail = { ...takeoffEntry[fieldName] };
    const isQuantitative = this.isQuantitativeProperty(propertyDetail.propertyType, fieldName);

    if (isQuantitative) {
      // For both items and elements, reset to original value for quantitative properties
      propertyDetail.value = propertyDetail.originalValue;
    } else {
      // Non-quantitative (descriptive) properties
      if (!takeoffEntry.parentId) {
        // For parent items only, recalculate descriptive properties from child elements
        const newParentValue: string | null | undefined = await this.resolveDescriptiveParentPropertyValueFromChildren(
          takeoffEntry,
          fieldName
        );
        if (newParentValue === undefined) {
          // No change needed if undefined
          return propertyDetail;
        }
        propertyDetail.value = newParentValue;
      } else {
        // For elements with descriptive properties, reset to original value
        propertyDetail.value = propertyDetail.originalValue;
      }
    }
    propertyDetail.originalValue = null;
    propertyDetail.isManuallyEdited = false;
    return propertyDetail;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
