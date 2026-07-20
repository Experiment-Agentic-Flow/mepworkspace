import { Injectable } from '@angular/core';
import {
  QuantityTakeoffOPFSService,
  ConnectFileItem,
  ChangeSetUpdateRequest,
  PRIMITIVE_FIELDS,
  getUnitForPropertyType,
  QuantityTakeoffManagerFacade,
  DEFAULT_CONNECT_FILE_ITEM_FIELDS,
  resolveParentSourceFileId,
  SOURCE_FILE_ID_KEY,
  CustomPropertiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';
import DataSource from 'devextreme/data/data_source';
import CustomStore from 'devextreme/data/custom_store';
import { Model3D, PropertyType } from '@hcworkspace/livecount/models/model';
import { filter, firstValueFrom, Subject, takeUntil } from 'rxjs';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { PropertyDetail, PropertyResetRequest } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Guid } from 'guid-typescript';

/**
 * Result structure for takeoff entry creation
 */
interface TakeoffInsertResult {
  entriesToCreate: ConnectFileItem[]; // Items/elements to send to backend API
  parentToUpdate?: ConnectFileItem; // Parent item to update in OPFS after API success (only for element insertions)
  itemToReturn: ConnectFileItem; // Item to return to the grid for display
}

/**
 * Represents a single property value change from the grid
 * Can be either a primitive value or a PropertyDetail object
 */
type GridPropertyValue = string | number | PropertyDetail | { value: string | number };

/**
 * Represents the values object from grid updates
 * Maps property name to its new value
 */
type GridUpdateValues = Record<string, GridPropertyValue>;

@Injectable({ providedIn: 'root' })
export class TakeoffItemDataSourceConfig {
  varies: string = 'Varies';
  selectedEstimateMeasurementSystem: MeasurementSystem;
  private fieldsToProject: (keyof ConnectFileItem)[] = [];
  private modelsList: Model3D[] = [];
  private unsubscribe$ = new Subject<void>();
  private selectedEstimateId: string;
  private cellDataToRestore: PropertyResetRequest = null;

  constructor(
    private quantityTakeoffOPFSService: QuantityTakeoffOPFSService,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private modelsApi: ModelsApi,
    private estimatesApi: EstimatesApi,
    private customPropertiesFacade: CustomPropertiesFacade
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
      onChanged: () => {
        this.quantityTakeoffManagerFacade.takeoffManagerLoadedSuccess(parentId); // Refresh data on any change
      },
      store: new CustomStore({
        key: 'id',
        load: () => this.loadTakeoffData(parentId),
        insert: (values) => this.handleGridInsert(values),
        update: (key, values) => this.handleGridUpdate(parentId, key, values),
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
    this.quantityTakeoffManagerFacade.addTakeoffEntry(insertResult.entriesToCreate, insertResult.parentToUpdate);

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
      // Get the parent item directly from OPFS service to copy missing properties
      const parentItem = await this.quantityTakeoffOPFSService.getEstimateItemById(rowData.parentId);

      // Copy jobModelId from parent to child element (needed for property type resolution)
      if (parentItem?.jobModelId) {
        baseItem.jobModelId = parentItem.jobModelId;
      }

      // Normalize element properties: preserve all metadata and add propertyType + unit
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
          entriesToCreate: [baseItem, updatedParent], // Both go to API for DB persistence
          parentToUpdate: updatedParent, // Parent will be replaced in OPFS after API success
          itemToReturn: baseItem,
        };
      } else {
        // For 3D items: Send only the element to backend API
        // Parent update will be persisted to OPFS after API success
        return {
          entriesToCreate: [baseItem],
          parentToUpdate: updatedParent,
          itemToReturn: baseItem,
        };
      }
    }

    // Creating a new item with its first element
    // Normalize parent properties: strip element-level metadata, keep value + propertyType + unit
    this.normalizeItemProperties(baseItem, false);

    // Create the child element
    const takeoffElement: ConnectFileItem = {
      ...rowData,
      id: Guid.create().toString(),
      parentId: baseItem.id,
      estimateId: this.selectedEstimateId,
      itemDescription: `${rowData.itemDescription} (1)`,
    } as ConnectFileItem;

    // Normalize element properties: preserve all metadata and add propertyType + unit
    this.normalizeItemProperties(takeoffElement, true);

    const resolvedSourceFileId = resolveParentSourceFileId([takeoffElement]);
    baseItem[SOURCE_FILE_ID_KEY] = resolvedSourceFileId;

    // Return:
    // - Both parent and element to send to API
    // - No parent update needed (new item creation)
    // - Parent to return to grid for display
    return {
      entriesToCreate: [baseItem, takeoffElement],
      parentToUpdate: undefined,
      itemToReturn: baseItem,
    };
  }

  /**
   * Normalizes object properties in a ConnectFileItem.
   * For model properties (those with a resolvable propertyType), adds propertyType and unit
   * so downstream consumers (backend publish, WinEst sync) can classify each property correctly.
   * Non-model properties (e.g. count) are left as-is for elements, or stripped to value-only for parents.
   * @param item The item to normalize
   * @param preserveMetadata When true (elements), preserves all existing properties
   *   (hasAnnotation, annotationId, drawingId, etc.) alongside propertyType and unit.
   *   When false (parent items), strips element-level metadata and keeps only value,
   *   propertyType, and unit.
   */
  private normalizeItemProperties(item: ConnectFileItem, preserveMetadata: boolean): void {
    const isMetric = this.selectedEstimateMeasurementSystem === MeasurementSystem.MetricScale;

    Object.keys(item).forEach((key) => {
      const prop = item[key];
      if (typeof prop !== 'object' || !prop) {
        return;
      }

      const propertyType = this.getPropertyTypeForItemProperty(key);

      if (propertyType !== undefined) {
        const unit = prop.unit || getUnitForPropertyType(propertyType, isMetric);
        // Convert quantitative values to numbers: DevExtreme's grid editors (and values loaded via
        // JSON round-trip) can hand back strings even for number-typed columns, especially for
        // properties that weren't previously present on the row. Without this, a quantitative
        // property could get persisted as a string, which then leaks into aggregation and any
        // future edits of the same column on other rows.
        const value = this.convertQuantitativeValue(prop.value, propertyType, key);
        item[key] = preserveMetadata ? { ...prop, value, propertyType, unit } : { value, propertyType, unit };
      } else if (!preserveMetadata) {
        // Non-model properties (e.g. count): strip element-level metadata for parents
        item[key] = { value: prop.value };
      }
    });
  }

  /**
   * Updates a parent item by recomputing properties from its child elements
   * @param parentId The ID of the parent item to update
   * @param elementToInclude Optional element to include in recomputation (for insertions before element is saved)
   * @param elementIdsToExclude Optional element IDs to exclude from recomputation (for deletions before elements are removed)
   * @returns The updated parent item, or undefined if update failed
   * @remarks
   * - Parent is recomputed but NOT persisted to OPFS
   * - The caller is responsible for persisting after successful API response
   * - For insertions: include the new element in the computation
   * - For deletions: exclude the deleted elements from the computation
   */
  async updateParentAfterElementChange(
    parentId: string,
    elementToInclude?: ConnectFileItem,
    elementIdsToExclude?: string[]
  ): Promise<ConnectFileItem | undefined> {
    try {
      // Get the parent item directly from OPFS service
      const parentItem = await this.quantityTakeoffOPFSService.getEstimateItemById(parentId);
      if (!parentItem) {
        console.warn(`Parent item ${parentId} not found for updating after element change`);
        return undefined;
      }

      // Load existing child elements from OPFS
      let existingElements = await firstValueFrom(
        this.quantityTakeoffOPFSService.loadEstimateElementsByParentId(parentId)
      );

      // If element IDs are provided to exclude (deletion case), filter them out
      if (elementIdsToExclude?.length) {
        existingElements = existingElements.filter((el) => !elementIdsToExclude.includes(el.id!));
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
   * @param values The property values to update (can be primitive or PropertyDetail)
   * @returns Promise resolving to true if update was successful, false otherwise
   */
  private async handleGridUpdate(parentId: string, key: string, values: GridUpdateValues): Promise<boolean> {
    const updatedProperty = Object.keys(values)[0];

    // Get the item being updated directly from OPFS service
    const item = parentId
      ? await this.quantityTakeoffOPFSService.getEstimateElementById(key, parentId)
      : await this.quantityTakeoffOPFSService.getEstimateItemById(key);

    // Apply the update to the item locally (this will be persisted by the effect)
    const newValue = this.extractNewValue(values[updatedProperty]);
    const isPrimitive = PRIMITIVE_FIELDS.includes(updatedProperty);

    if (isPrimitive) {
      item[updatedProperty] = newValue;
    } else {
      // For non-primitive properties, update based on origin
      this.updateNonPrimitiveProperty(item, updatedProperty, item[updatedProperty], newValue);
    }

    // Compute the updated parent if this is an element update (for non-primitive fields only)
    // Pass the updated element to include and its ID to exclude (replaces element in calculation)
    let updatedParent: ConnectFileItem | undefined;
    if (parentId && !isPrimitive) {
      updatedParent = await this.updateParentAfterElementChange(parentId, item, [item.id]);
    }

    // Dispatch the update action - effect will handle API call and OPFS updates
    this.quantityTakeoffManagerFacade.updateTakeoffEntry(item, updatedProperty, updatedParent);

    // Wait for the effect to complete and return success/failure
    const result = await firstValueFrom(this.quantityTakeoffManagerFacade.updateTakeoffEntryResponse$);

    // Return the success status directly
    return result.isSuccess;
  }

  /**
   * Extracts the actual value from a property change.
   * Handles both PropertyDetail objects and primitive values.
   * @param propertyChange The incoming property change object
   * @returns The extracted value
   */
  private extractNewValue(propertyChange: GridPropertyValue): string | number {
    if (typeof propertyChange === 'object' && 'value' in propertyChange) {
      return propertyChange.value;
    }
    return propertyChange as string | number;
  }

  /**
   * Updates a non-primitive property (PropertyDetail) on an item based on its origin.
   * Handles both manual takeoff items (no restore) and 3D model items (restore support).
   * @param item The item to update
   * @param propertyName The name of the property to update
   * @param existingProperty The existing property value (PropertyDetail or primitive)
   * @param newValue The new value for the property
   */
  private updateNonPrimitiveProperty(
    item: ConnectFileItem,
    propertyName: string,
    existingProperty: PropertyDetail,
    newValue: string | number
  ): void {
    const isManualTakeoff = item.origin === OriginType.manual;
    const propertyType = this.getPropertyTypeForItemProperty(propertyName);
    // Convert to a real number for quantitative properties — the incoming newValue may arrive as a
    // string (e.g. from a DevExtreme editor on a row that didn't previously have this property, or
    // from data loaded via JSON round-trip), even when the column's dataType is 'number'.
    const convertedValue = this.convertQuantitativeValue(newValue, propertyType, propertyName);

    // PropertyDetail type
    if (this.isPropertyDetail(existingProperty)) {
      const prevValue = existingProperty.value;
      if (prevValue !== convertedValue) {
        // For 3D model takeoff only: track original value for restore functionality
        // Skip for custom property elements — they save directly to PSet (no changeset restore)
        const isCustomPropertyElement = !!item.parentId && this.isCustomProperty(propertyName);
        if (!isManualTakeoff && !existingProperty.isManuallyEdited && !isCustomPropertyElement) {
          existingProperty.originalValue = prevValue;
          existingProperty.isManuallyEdited = true;
        }
        // Update the value for both manual and 3D model takeoffs
        existingProperty.value = convertedValue;
      }
      item[propertyName] = existingProperty;
    }
    // Create new PropertyDetail for custom properties
    else if (!existingProperty && !this.isPrimitiveField(propertyName)) {
      // For manual takeoff, isManuallyEdited should be false (no restore concept)
      item[propertyName] = this.createNewPropertyDetail(convertedValue, !isManualTakeoff, propertyType);
    }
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
   * Checks if a property name corresponds to a custom property
   * @param propertyName The property name to check
   * @returns True if the property is a custom property
   */
  private isCustomProperty(propertyName: string): boolean {
    return this.customPropertiesFacade.customProperties().some((cp) => cp.id === propertyName);
  }

  /**
   * Converts a property value to a number when its property type is quantitative.
   * DevExtreme's default editors can hand back a string for a number-typed column when the row
   * previously had no value for that property (or the value round-tripped through JSON), and
   * without this the string would be persisted and would poison downstream aggregation/sum logic.
   * Non-quantitative and empty/null/undefined values are returned unchanged.
   * @param value The raw value coming from the grid or storage
   * @param propertyType The resolved property type for this field (if known)
   * @param propertyName The field name (used for the 'count' special-case in isQuantitativeProperty)
   * @returns The converted numeric value, or the original value if not quantitative/parseable
   */
  private convertQuantitativeValue(
    value: string | number,
    propertyType: PropertyType | undefined,
    propertyName: string
  ): string | number {
    if (value === '' || value === null || value === undefined) {
      return value;
    }

    const isQuantitative = this.isQuantitativeProperty(propertyType, propertyName);
    return isQuantitative && !isNaN(Number(value)) ? Number(value) : value;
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
  private getPropertyTypeForItemProperty(propKey: string): PropertyType | undefined {
    // Check custom properties first
    const customProp = this.customPropertiesFacade.customProperties().find((cp) => cp.id === propKey);
    if (customProp) {
      return customProp.propertyType;
    }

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
    const propDef = activePropsInfo.activeProperties.find((def) => def.propertyName === strippedPropKey);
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
      propertyType === PropertyType.Count ||
      propertyName === 'count'
    );
  }
  /**
   * Updates the parent item when an element is updated
   * Handles both quantitative (numeric) and descriptive (text) properties with delta logic
   * @param parentItem The parent item to update
   * @param prop The property being updated
   * @param newValue The new value for the property
   * @param prevValue The previous value of the property
   * @returns Promise that resolves when the parent item has been updated
   */
  private async updateParentItemOnElementUpdate(
    parentItem: ConnectFileItem | undefined,
    prop: string,
    newValue: number | string,
    prevValue: number | string
  ): Promise<void> {
    // Guard: Check if property exists on parent
    if (!parentItem[prop]) {
      console.warn(`Cannot update parent item: property "${prop}" does not exist on parent`);
      return;
    }

    const propertyType = this.getPropertyTypeForItemProperty(prop);
    const isQuantitative = this.isQuantitativeProperty(propertyType, prop);

    // Branch 1: Property exists and is not manually edited
    if (!parentItem[prop].isManuallyEdited) {
      if (isQuantitative) {
        // Apply delta formula for quantitative properties
        parentItem[prop].value = Number(parentItem[prop].value) + (Number(newValue) - Number(prevValue));
      } else {
        // Recalculate descriptive properties from all child elements
        await this.updateDescriptiveProperty(parentItem, prop);
      }
      return;
    }

    // Branch 2: Property exists and is manually edited
    if (isQuantitative) {
      // For quantitative, update originalValue for revert logic
      parentItem[prop].originalValue = Number(parentItem[prop].originalValue) + (Number(newValue) - Number(prevValue));
    }
    // For manually edited descriptive properties: do nothing (parent value is fixed by manual edit)
  }

  /**
   * Handles update logic for descriptive properties (non-quantitative)
   */
  private async updateDescriptiveProperty(parentItem: ConnectFileItem, prop: string): Promise<void> {
    const newParentValue: string | null | undefined = await this.resolveDescriptiveParentPropertyValueFromChildren(
      parentItem,
      prop
    );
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
      return await this.quantityTakeoffOPFSService.updateEstimateElement(
        item.id,
        item.parentId,
        propertyUpdated,
        item[propertyUpdated]
      );
    } else {
      return await this.quantityTakeoffOPFSService.updateEstimateItem(item.id, propertyUpdated, item[propertyUpdated]);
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

      // Case 0: sourceFileId
      if (key === SOURCE_FILE_ID_KEY && typeof recomputedValue === 'string') {
        parentItem[key] = recomputedValue;
        continue;
      }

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
      (key) => !this.isPrimitiveField(key) && this.isPropertyDetail(parentItem[key])
    );

    // Find properties that exist on parent but are NOT in recomputed values
    const propertiesToReset = parentPropertyKeys.filter(
      (key) => !(key in recomputedValues) && !parentItem[key]?.isManuallyEdited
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
      const parentItem = await this.quantityTakeoffOPFSService.getEstimateItemById(parentId);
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
