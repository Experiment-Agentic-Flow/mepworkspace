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
  DEFAULT_CONNECT_FILE_ITEM_FIELDS,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { Store } from '@ngrx/store';
import DataSource from 'devextreme/data/data_source';
import CustomStore from 'devextreme/data/custom_store';
import { Model3D, PropertyType } from '@hcworkspace/livecount/models/model';
import { filter, firstValueFrom, Subject, takeUntil, map } from 'rxjs';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { PropertyDetail, PropertyResetRequest } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Guid } from 'guid-typescript';

/**
 * Result structure for takeoff entry creation
 */
interface TakeoffInsertResult {
  entriesToCreate: ConnectFileItem[];  // Items/elements to send to backend API
  parentToUpdate?: ConnectFileItem;     // Parent item to update in OPFS after API success (only for element insertions)
  itemToReturn: ConnectFileItem;        // Item to return to the grid for display
}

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
        filter((item) => !!item)
      )
      .subscribe((item) => {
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
        insert: (values) => this.handleGridInsert(values),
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
   * Handles grid insert by creating item + element and dispatching action
   * @param values Partial row data from the grid
   * @returns Promise resolving to the inserted item
   */
  private async handleGridInsert(values: Partial<ConnectFileItem>): Promise<ConnectFileItem> {
    const insertResult = await this.buildTakeoffItemWithElements(values);

    // Dispatch the action with entries to send to API and parent to update after success
    this.quantityTakeoffManagerFacade.addTakeoffEntry(
      insertResult.entriesToCreate,
      insertResult.parentToUpdate
    );
    
    // Return the appropriate item to display in the grid
    return insertResult.itemToReturn;
  }

  /**
   * Builds takeoff data - either a new item with its initial element, or just an element
   * @param rowData Partial row data from the grid
   * @returns TakeoffInsertResult containing entries to create, optional parent to update, and item to return to grid
   * @remarks 
   * - For new items: Returns parent+element to create, parent to return to grid
   * - For elements under existing items: Returns only element to create, parent to update after API success, element to return to grid
   */
  private async buildTakeoffItemWithElements(rowData: Partial<ConnectFileItem>): Promise<TakeoffInsertResult> {
    const baseItem: ConnectFileItem = {
      ...rowData,
      id: Guid.create().toString(),
      estimateId: this.selectedEstimateId,
    } as ConnectFileItem;

    // If parentId exists, we're adding an element to an existing item
    if (rowData.parentId) {
      // Get the parent item to copy missing properties
      const parentItem = await this.getItemFromOPFS(rowData.parentId);
      
      // Copy jobModelId from parent to child element (needed for property type resolution)
      if (parentItem?.jobModelId) {
        baseItem.jobModelId = parentItem.jobModelId;
      }
      
      // Normalize existing object properties to include propertyType while preserving other properties
      this.normalizeItemProperties(baseItem, true);

      // Update parent item to reflect the new element addition
      // This will recompute parent properties but NOT persist to OPFS yet
      const updatedParent = await this.updateParentAfterElementChange(rowData.parentId, baseItem);

      // Check if this is a manual item (no jobModelId from 3D model)
      const isManualItem = !parentItem?.jobModelId;

      if (isManualItem && updatedParent) {
        // For manual items: Send both element and updated parent to backend API
        // But for OPFS, we'll persist element via add and parent via replace (to avoid duplicates)
        return {
          entriesToCreate: [baseItem, updatedParent],  // Both go to API for DB persistence
          parentToUpdate: updatedParent,  // Parent will be replaced in OPFS after API success
          itemToReturn: baseItem
        };
      } else {
        // For 3D items: Send only the element to backend API
        // Parent update will be persisted to OPFS after API success
        return {
          entriesToCreate: [baseItem],
          parentToUpdate: updatedParent,
          itemToReturn: baseItem
        };
      }
    }

    // Creating a new item with its first element
    // Normalize all object properties to preserve existing properties (no propertyType for parent)
    this.normalizeItemProperties(baseItem, false);

    // Create the child element
    const takeoffElement: ConnectFileItem = {
      ...rowData,
      id: Guid.create().toString(),
      parentId: baseItem.id,
      estimateId: this.selectedEstimateId,
      itemDescription: `${rowData.itemDescription} (1)`,
    } as ConnectFileItem;

    // Normalize element properties to include propertyType (element needs full property details)
    this.normalizeItemProperties(takeoffElement, true);

    // Return:
    // - Both parent and element to send to API
    // - No parent update needed (new item creation)
    // - Parent to return to grid for display
    return {
      entriesToCreate: [baseItem, takeoffElement],
      parentToUpdate: undefined,
      itemToReturn: baseItem
    };
  }

  /**
   * Normalizes object properties in a ConnectFileItem
   * @param item The item to normalize
   * @param includePropertyType Whether to include propertyType (true for elements, false for parent items)
   * @remarks
   * - For elements (includePropertyType=true): Preserves all existing properties and adds propertyType
   * - For parent items (includePropertyType=false): Extracts only the value property
   */
  private normalizeItemProperties(item: ConnectFileItem, includePropertyType: boolean): void {
    Object.keys(item).forEach((key) => {
      if (typeof item[key] === 'object' && !!item[key]) {
        if (includePropertyType) {
          // For elements: preserve all properties and add propertyType
          const propertyType = this.getPropertyTypeForItemProperty(key);
          item[key] = { ...item[key], propertyType };
        } else {
          // For parent items: extract only the value property
          const value = item[key].value;
          item[key] = { value };
        }
      }
    });
  }

  /**
   * Updates a parent item by recomputing properties from its child elements
   * @param parentId The ID of the parent item to update
   * @param elementToInclude Optional element to include in recomputation (for insertions before element is saved)
   * @param elementIdToExclude Optional element ID to exclude from recomputation (for deletions before element is removed)
   * @returns The updated parent item, or undefined if update failed
   * @remarks 
   * - Parent is recomputed but NOT persisted to OPFS
   * - The caller is responsible for persisting after successful API response
   * - For insertions: include the new element in the computation
   * - For deletions: exclude the deleted element from the computation
   */
  private async updateParentAfterElementChange(
    parentId: string, 
    elementToInclude?: ConnectFileItem,
    elementIdToExclude?: string
  ): Promise<ConnectFileItem | undefined> {
    try {
      // Get the parent item
      const parentItem = await this.getItemFromOPFS(parentId);
      if (!parentItem) {
        console.warn(`Parent item ${parentId} not found for updating after element change`);
        return undefined;
      }

      // Load existing child elements from OPFS
      let existingElements = await firstValueFrom(
        this.quantityTakeoffOPFSService.loadEstimateElementsByParentId(parentId)
      );

      // If an element ID is provided to exclude (deletion case), filter it out
      if (elementIdToExclude) {
        existingElements = existingElements.filter(el => el.id !== elementIdToExclude);
      }

      // If an element is provided to include (insertion case), add it to the aggregation
      const allElements = elementToInclude ? [...existingElements, elementToInclude] : existingElements;

      // Use the data processor worker to recompute item properties from elements
      const recomputedValues = await firstValueFrom(
        this.quantityTakeoffOPFSService.recomputeItemProperties(allElements)
      );

      // Skip update if no recomputed values are available
      if (!recomputedValues?.propertyValues) {
        console.warn(`No recomputed values available for updating parent item`);
        return undefined;
      }

      // Apply the recomputed values to the parent
      this.updateParentPropertiesWithRecomputedValues(parentItem, recomputedValues.propertyValues);
      
      // Return the updated parent item
      return parentItem;
    } catch (error) {
      console.error(`Error updating parent after element change:`, error);
      return undefined;
    }
  }

  /**
   * Handles grid updates by dispatching an action to update takeoff items.
   * The effect will handle the appropriate API call (updateTakeoffItem for 3D items, applyTakeoffChanges for manual items)
   * and OPFS updates upon success.
   * @param parentId Parent ID if updating an element
   * @param key The ID of the item or element being updated
   * @param values The property values to update
   * @returns Promise resolving to the updated item
   */
  private async handleGridUpdate(parentId: string, key: string, values: any): Promise<ConnectFileItem> {
    const updatedProperty = Object.keys(values)[0];
    if (!updatedProperty) {
      console.warn('No valid property to update');
      return Promise.reject('No valid property to update');
    }

    // Get the item being updated
    const item = parentId 
      ? await this.getElementFromOPFS(key, parentId) 
      : await this.getItemFromOPFS(key);
    
    if (!item) {
      console.error(`Item with ID ${key} not found`);
      return Promise.reject('Item not found');
    }

    // Apply the update to the item locally (this will be persisted by the effect)
    const newValue = this.extractNewValue(values[updatedProperty]);
    const isPrimitive = PRIMITIVE_FIELDS.includes(updatedProperty);
    
    if (isPrimitive) {
      item[updatedProperty] = newValue;
    } else {
      // For non-primitive properties, update based on origin
      this.updateItemProperty(item, updatedProperty, item[updatedProperty], newValue);
    }

    // Compute the updated parent if this is an element update (for non-primitive fields only)
    let updatedParent: ConnectFileItem | undefined;
    if (parentId && !isPrimitive) {
      updatedParent = await this.recomputeParentAfterElementUpdate(parentId, item, updatedProperty, newValue);
    }

    // Dispatch the update action - effect will handle API call and OPFS updates
    this.quantityTakeoffManagerFacade.updateTakeoffEntry(
      item,
      updatedProperty,
      updatedParent
    );

    // Return the updated item for immediate grid display
    return item;
  }

  /**
   * Recomputes parent properties after an element update
   * This includes the updated element in the calculation by treating it as if it were already persisted
   * @param parentId The ID of the parent item
   * @param updatedElement The element with the updated value
   * @param propertyName The property being updated
   * @param newValue The new value for the property
   * @returns The updated parent item, or undefined if recomputation failed
   */
  private async recomputeParentAfterElementUpdate(
    parentId: string,
    updatedElement: ConnectFileItem,
    propertyName: string,
    newValue: any
  ): Promise<ConnectFileItem | undefined> {
    try {
      const parentItem = await this.getItemFromOPFS(parentId);
      if (!parentItem) {
        console.warn(`Parent item ${parentId} not found for recomputation`);
        return undefined;
      }

      // Load existing child elements from OPFS
      const existingElements = await firstValueFrom(
        this.quantityTakeoffOPFSService.loadEstimateElementsByParentId(parentId)
      );

      // Replace the element being updated with its updated version in the list
      const elementsForRecomputation = existingElements.map(el => 
        el.id === updatedElement.id ? updatedElement : el
      );

      // Use the worker to recompute item properties from elements
      // This handles both quantitative and descriptive properties
      const recomputedValues = await firstValueFrom(
        this.quantityTakeoffOPFSService.recomputeItemProperties(elementsForRecomputation)
      );

      if (recomputedValues?.propertyValues) {
        this.updateParentPropertiesWithRecomputedValues(parentItem, recomputedValues.propertyValues);
      }

      return parentItem;
    } catch (error) {
      console.error(`Error recomputing parent after element update:`, error);
      return undefined;
    }
  }

  /**
   * Handles deletion of a grid item by dispatching deletion request and updating OPFS on success.
   * @param key The unique identifier of the item or element to delete
   * @returns Promise that resolves when the deletion process is complete
   */
  private async handleGridDelete(key: string): Promise<void> {
    try {
      // Use selectedRowItem to determine if this is an element and get its parentId
      const isSelectedItem = this.selectedRowItem?.id === key;
      const parentId = isSelectedItem ? this.selectedRowItem?.parentId : undefined;
      
      let updatedParent: ConnectFileItem | undefined;
      
      // For element deletions (both manual and 3D), compute updated parent BEFORE deletion
      if (parentId) {
        updatedParent = await this.updateParentAfterElementChange(parentId, undefined, key);
      }
      
      // Dispatch deletion to API - effect will handle OPFS cleanup on success
      if (this.selectedRowItem?.origin === OriginType.manual) {
        this.quantityTakeoffManagerFacade.deleteManualTakeoff(key, updatedParent);
      } else if (this.selectedRowItem?.origin === OriginType.model3D) {
        this.quantityTakeoffManagerFacade.deleteQuantityTakeoffItem(key, updatedParent);
      }
    } catch (error) {
      console.error('Error during grid item deletion:', error);
      throw error;
    }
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
    const item = parentId ? await this.getElementFromOPFS(key, parentId) : await this.getItemFromOPFS(key);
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
    const isManualTakeoff = item.origin === OriginType.manual;

    // PropertyDetail type
    if (this.isPropertyDetail(existingProperty)) {
      prevValue = existingProperty.value;
      if (prevValue !== newValue) {
        if (isManualTakeoff) {
          // Manual takeoff: no restore concept, just update the value
          // originalValue stays null, isManuallyEdited stays false
          existingProperty.value = newValue;
        } else {
          // 3D model takeoff: support restore with originalValue and isManuallyEdited
          if (!existingProperty.isManuallyEdited) {
            existingProperty.originalValue = prevValue;
            existingProperty.isManuallyEdited = true;
          }
          existingProperty.value = newValue;
        }
      }
      item[propertyName] = existingProperty;
    }
    // Create new PropertyDetail for custom properties
    else if (!existingProperty && !this.isPrimitiveField(propertyName)) {
      const propertyType = this.getPropertyTypeForItemProperty(propertyName);
      // For manual takeoff, isManuallyEdited should be false (no restore concept)
      item[propertyName] = this.createNewPropertyDetail(newValue, !isManualTakeoff, propertyType);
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

  private getPropertyTypeForItemProperty(propKey: string): PropertyType | undefined {
    // Extract jobModelId and find active properties in a single loop
    let activePropsInfo: Model3D | undefined;
    let jobModelId: string | undefined;
    
    for (const model of this.modelsList) {
      if (propKey.includes(model.id)) {
        jobModelId = model.id;
        activePropsInfo = model;
        break;
      }
    }

    // If no jobModelId found in propKey, cannot determine property type
    if (!jobModelId || !activePropsInfo) {
      return undefined;
    }

    // Strip the jobModelId suffix to get the actual property name
    const suffix = `_${jobModelId}`;
    const strippedPropKey = propKey.endsWith(suffix) ? propKey.split(suffix)[0] : propKey;

    // Try to match by propertyName,pSetName format if prop contains a comma
    if (strippedPropKey.includes(',')) {
      const [propertyName, pSetName] = strippedPropKey.split(',');
      const psetDef = activePropsInfo.activeProperties.find(
        (def) => def.propertyName === propertyName && def.pSetName === pSetName
      );
      return psetDef?.propertyType;
    }
    
    // Try to match by propertyName only (for simple properties without pSetName)
    const propDef = activePropsInfo.activeProperties.find(
      (def) => def.propertyName === strippedPropKey
    );
    return propDef?.propertyType;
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
    const propertyType = this.getPropertyTypeForItemProperty(prop);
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
    
    // Get unique values, treating null, undefined, and empty string as distinct values
    const uniqueValues = new Set(childPropertyValues);
    
    // If there's more than one unique value (including null/undefined/empty as separate values),
    // or if we have different combinations of null/undefined/empty with actual values, return 'Varies'
    if (uniqueValues.size > 1) {
      return this.varies;
    }
    
    // If all values are the same (including all null, all undefined, or all empty), return that value
    return childPropertyValues[0];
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
    const keys = Object.keys(recomputedValues);

    // Handle properties that were recomputed
    for (const key of keys) {
      const recomputedValue = recomputedValues[key];
      const parentProp = parentItem[key];

      // Case 1: Property doesn't exist on parent - create it
      if (!parentProp) {
        const propertyType = this.getPropertyTypeForItemProperty(key);
        parentItem[key] = this.createNewPropertyDetail(recomputedValue, false, propertyType);
        continue;
      }

      // Case 2: Property exists as PropertyDetail
      if (this.isPropertyDetail(parentProp)) {
        if (parentProp.isManuallyEdited) {
          // For manually edited properties, only update originalValue
          parentProp.originalValue = recomputedValue;
        } else {
          // For auto-calculated properties, update the value directly
          parentProp.value = recomputedValue;
        }
      } else {
        // Case 3: Property exists as primitive field - update directly
        parentItem[key] = recomputedValue;
      }
    }

    // Handle properties that exist on parent but are NOT in recomputed values
    // This happens when all child elements are deleted or no child has a value for this property
    this.resetPropertiesNotInRecomputedValues(parentItem, recomputedValues);
  }

  /**
   * Resets parent properties that are not present in the recomputed values.
   * This handles cases where all elements are deleted or no elements have values for certain properties.
   * @param parentItem The parent item to update
   * @param recomputedValues The recomputed property values (used to identify missing properties)
   */
  private resetPropertiesNotInRecomputedValues(
    parentItem: ConnectFileItem,
    recomputedValues: { [key: string]: string | number }
  ): void {
    // Get all non-primitive property keys from the parent item
    const parentPropertyKeys = Object.keys(parentItem).filter(
      key => !this.isPrimitiveField(key) && this.isPropertyDetail(parentItem[key])
    );

    // Find properties that exist on parent but are NOT in recomputed values
    const propertiesToReset = parentPropertyKeys.filter(
      key => !(key in recomputedValues) && !parentItem[key]?.isManuallyEdited
    );

    // Delete these properties from the parent (no child values exist for them)
    for (const key of propertiesToReset) {
      delete parentItem[key];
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
      await this.updateItemAfterElementReset(takeoffEntry.parentId, fieldName, originalModelValue, manuallyEditedValue);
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
      await this.updateParentItemOnElementUpdate(parentItem, fieldName, originalModelValue, manuallyEditedValue);

      await this.updateEstimateItemOrElementOnOPFS(parentItem, fieldName, false);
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
