/**
 * Connect file Data Processor
 * Handles connect file data processing tasks like grouping and merging
 */

import { Injectable } from '@angular/core';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import {
  AggregatedPropertyDetails,
  ConnectFileProcessingRequest,
  PropertyValuesMap,
  RecomputedPropertyValues,
  SegregatedConnectFileItems,
} from '../models/data-processor';
import { getCovertedPropertyValue, getUnitForPropertyType } from '../utils/unit-conversion.util';
import {
  EXCLUDED_NON_GEOMETRIC_IFC_CLASSES,
  ElementCustomPropertyValues,
  getIfcClassNamesMapByItemTypes,
  getItemTypesByIndustry,
  OriginType,
  PsetDefinition,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ChangeSetDetails } from '../models/change-set-details';
import { invisibleUnicodeText } from '@hcworkspace/livecount/quantity-takeoff/model';
import { DEFAULT_CONNECT_FILE_ITEM_FIELDS, PRIMITIVE_FIELDS } from '../constants/connect-file.constants';
import { resolveParentSourceFileId, SOURCE_FILE_ID_KEY } from '../utils/connect-file-processor.utils';

@Injectable({
  providedIn: 'root',
})
export class ConnectFileProcessor {
  /**
   * Processes connect file items by normalizing units, grouping, and applying change sets
   * @param processingRequest Object containing items to process, grouping criteria, model ID, and other processing parameters
   * @returns Flat array of ConnectFileItems with parent-child relationships and applied change sets
   */
  convertAndAggregateItemsByGroup(processingRequest: ConnectFileProcessingRequest): ConnectFileItem[] {
    // Early return if no data
    if (!processingRequest.Items?.length) {
      return [];
    }

    // Prepare psetDefinitions for lookup with modelId to distinguish properties from different models
    const psetDefMap = new Map(
      processingRequest.psetDefinitions.map((pset) => [
        `${pset.propertyName},${pset.pSetName}${processingRequest.modelId ? `_${processingRequest.modelId}` : ''}`,
        pset,
      ])
    );

    // Prepare custom property definitions for O(1) lookup by ID
    const customPropertiesMap = new Map((processingRequest.estimateCustomProperties ?? []).map((cp) => [cp.id, cp]));

    // Group items by composite key
    const groups = this.normalizeUnitsAndGroupItemsByProperties(processingRequest, psetDefMap, customPropertiesMap);

    // Create result array with headers and children
    return this.createHeadersAndChildItems(
      groups,
      processingRequest.modelId,
      processingRequest.changeSetDetails,
      psetDefMap,
      customPropertiesMap
    );
  }

  /**
   * Normalizes item property units and groups items by composite key
   * Manual elements are handled separately - they are grouped by their parentId instead of property values
   * @param processingRequest Contains items to process, grouping criteria, and metric/imperial flag
   * @param psetDefMap Map of property set definitions for unit conversion
   * @returns Map of grouped items by composite key
   */
  private normalizeUnitsAndGroupItemsByProperties(
    processingRequest: ConnectFileProcessingRequest,
    psetDefMap: Map<string, PsetDefinition>,
    customPropertiesMap: Map<string, PsetDefinition>
  ): Map<string, ConnectFileItem[]> {
    let groups = new Map<string, ConnectFileItem[]>();
    const manualElements: ConnectFileItem[] = [];

    // Build lookup map for custom properties data by element ID
    const customPropsDataMap = new Map<string, Record<string, string | number>>();
    if (processingRequest.customPropertiesData?.length) {
      for (const entry of processingRequest.customPropertiesData) {
        customPropsDataMap.set(entry.elementId, entry.propertyValues);
      }
    }

    // Process only 3D elements
    for (const item of processingRequest.Items) {
      if (item.origin === OriginType.manual) {
        // Collect manual elements
        manualElements.push(item);
      } else {
        // Convert and group 3D elements
        const convertedItem = this.convertItemPropertyValues(item, processingRequest.isMetricJob, psetDefMap);

        // Apply custom property values from PSet service
        this.applyCustomPropertyValues(convertedItem, customPropsDataMap, customPropertiesMap, processingRequest.isMetricJob);

        groups = this.addItemToGroup(
          convertedItem,
          processingRequest.groupBy,
          processingRequest.modelId,
          processingRequest.estimateId,
          groups
        );
      }
    }

    // Add manual elements based on their parentId
    for (const manualElement of manualElements) {
      groups = this.addManualElementToGroup(manualElement, processingRequest.modelId, groups);
    }

    return groups;
  }

  /**
   * Converts item property values based on their property type and metric/imperial settings
   * @param item The ConnectFileItem to convert properties for
   * @param isMetricJob Whether the job uses metric (true) or imperial (false) units
   * @param psetDefinitionMap Map of property set definitions for type information
   * @returns Converted ConnectFileItem with transformed property values and correct units
   */
  private convertItemPropertyValues(
    item: ConnectFileItem,
    isMetricJob: boolean,
    psetDefinitionMap: Map<string, PsetDefinition>
  ): ConnectFileItem {
    const converted: ConnectFileItem = { ...item };
    Object.keys(item).forEach((key) => {
      if (!DEFAULT_CONNECT_FILE_ITEM_FIELDS.includes(key)) {
        const propertyValue = item[key];
        const psetDefinition = psetDefinitionMap.get(key);
        let convertedPropertyValue = propertyValue;
        //convert even if the value is empty
        if (psetDefinition) {
          let propertyType = psetDefinition.propertyType;
          if (
            propertyType === PropertyType.LengthMeasure ||
            propertyType === PropertyType.AreaMeasure ||
            propertyType === PropertyType.VolumeMeasure
          ) {
            convertedPropertyValue = getCovertedPropertyValue(propertyType, propertyValue as number, isMetricJob);
          }

          converted[key] = {
            quantityTakeoffId: null,
            value: convertedPropertyValue,
            propertyType: propertyType,
            annotationId: null,
            hasAnnotation: false,
            originalValue: null,
            isManuallyEdited: false,
            unit: getUnitForPropertyType(propertyType, isMetricJob),
          } as PropertyDetail;
        }
      }
    });
    return converted;
  }

  /**
   * Applies custom property values from PSet service to a converted item
   * Matches the item's original ID against custom properties data and creates PropertyDetail objects
   * @param item The converted ConnectFileItem to apply custom property values to
   * @param customPropsDataMap Map of element ID → property values
   * @param customPropertiesMap Map of custom property ID → definition, loaded from NgRx state (for type/unit info)
   * @param isMetricJob Whether the job uses metric (true) or imperial (false) units
   */
  private applyCustomPropertyValues(
    item: ConnectFileItem,
    customPropsDataMap: Map<string, Record<string, string | number>>,
    customPropertiesMap: Map<string, PsetDefinition>,
    isMetricJob: boolean
  ): void {
    if (customPropsDataMap.size === 0 || !item.id) {
      return;
    }

    const elementProps = customPropsDataMap.get(item.id);
    if (!elementProps) {
      return;
    }

    for (const [propertyId, value] of Object.entries(elementProps)) {
      // Look up the custom property definition to determine the type
      const customPropDef = customPropertiesMap.get(propertyId);
      const propertyType = customPropDef?.propertyType ?? null;
      const unit = propertyType ? getUnitForPropertyType(propertyType, isMetricJob) : undefined;

      item[propertyId] = {
        quantityTakeoffId: null,
        value,
        propertyType,
        annotationId: null,
        hasAnnotation: false,
        originalValue: null,
        isManuallyEdited: false,
        unit,
      } as PropertyDetail;
    }
  }

  /**
   * Groups an item based on a composite key created from specified fields
   * @param item The ConnectFileItem to add to a group
   * @param groupBy Array of property keys to use when building the composite key
   * @param modelId Model ID to assign to the jobModelId field
   * @param estimateId Estimate ID to assign to the estimateId field
   * @param groups Existing map of grouped items to update
   * @returns Updated map with the item added to its appropriate group
   */
  private addItemToGroup(
    item: ConnectFileItem,
    groupBy: Array<keyof ConnectFileItem>,
    modelId: string,
    estimateId: string,
    groups: Map<string, ConnectFileItem[]>
  ): Map<string, ConnectFileItem[]> {
    // Create composite key from all groupBy fields
    const compositeKey = groupBy
      .map((field) => {
        const fieldValue = item[field]?.value;

        if (fieldValue === undefined || fieldValue === '') {
          return invisibleUnicodeText;
        }

        return fieldValue;
      })
      .join(' - ');
    // Set the group in the map
    if (!groups.has(compositeKey)) {
      groups.set(compositeKey, []);
    }

    // Add model ID and estimate ID to the item
    const itemWithIds = {
      ...item,
      ...(modelId && { jobModelId: modelId }),
      ...(estimateId && { estimateId: estimateId }),
    };

    // Add to group
    groups.get(compositeKey).push(itemWithIds);
    return groups;
  }

  /**
   * Adds a manual element to groups based on its parentId
   * Manual elements are not grouped by property values - instead they are grouped by their intended parent
   * @param manualElement The manual element to add to a group
   * @param modelId Model ID to use for constructing expected parent IDs
   * @param groups Existing map of grouped items to update
   * @returns Updated map with the manual element added to its appropriate group
   */
  private addManualElementToGroup(
    manualElement: ConnectFileItem,
    modelId: string,
    groups: Map<string, ConnectFileItem[]>
  ): Map<string, ConnectFileItem[]> {
    // Manual elements should have a parentId that matches a header record ID
    // The parentId format is: modelId_compositeKey (e.g., "model-1_ProductName")
    // We need to extract the compositeKey part to find the matching group

    const expectedParentId = manualElement.parentId;

    // Extract composite key from the parentId
    // Format: "modelId_compositeKey" or just "compositeKey" (if no modelId)
    let compositeKey: string;
    if (modelId) {
      const prefix = `${modelId}_`;
      compositeKey = expectedParentId.startsWith(prefix) ? expectedParentId.slice(prefix.length) : expectedParentId;
    } else {
      compositeKey = expectedParentId;
    }

    // Check if this group already exists
    if (groups.has(compositeKey)) {
      // Add to existing group
      groups.get(compositeKey).push(manualElement);
    } else {
      // Create new group for this manual element
      groups.set(compositeKey, [manualElement]);
    }

    return groups;
  }

  /**
   * Creates header and child records from grouped items with change set application
   * @param groups Map of items grouped by composite key
   * @param modelId Model ID to assign to created items
   * @param changeSetDetails Array of change sets to apply to items
   * @param psetDefMap Map of property definitions for change set application
   * @param customPropertiesMap Map of custom property ID → definition, used to resolve property type for header-level custom property changesets
   * @returns Flat array containing both header records and their child items, with deleted items filtered out
   */
  private createHeadersAndChildItems(
    groups: Map<string, ConnectFileItem[]>,
    modelId: string,
    changeSetDetails: ChangeSetDetails[],
    psetDefMap: Map<string, PsetDefinition>,
    customPropertiesMap: Map<string, PsetDefinition> = new Map()
  ): ConnectFileItem[] {
    // Early return for empty data
    if (!groups.size) {
      return [];
    }

    // Create change set lookup map for O(1) access
    const changeSetMap = this.buildChangeSetMap(changeSetDetails.filter((cs) => !cs?.isDeleted));
    const deletedItemIds = new Set<string>(
      changeSetDetails
        .filter((cs) => cs?.isDeleted)
        .map((cs) => cs?.id)
        .filter(Boolean)
    );
    // Create result arrays for headers and children
    const result: ConnectFileItem[] = [];
    const headerRecords: ConnectFileItem[] = [];

    // Process each group once
    groups.forEach((items, groupKey) => {
      const parentId = modelId ? `${modelId}_${groupKey}` : groupKey;
      if (deletedItemIds.has(parentId)) {
        return; // Skip processing if this group is marked as deleted
      }
      // Process child items
      const childItems = items
        .map((item, index) => {
          // Manual elements retain their original ID and description; 3D elements get modelId prefix and auto-generated description
          let childId: string;
          let childDescription: string;

          if (item.origin === OriginType.manual) {
            childId = item.id;
            childDescription = item.itemDescription;
          } else {
            childId = modelId ? `${modelId}_${item.id}` : item.id;
            childDescription = `${groupKey} (${index + 1})`;
          }

          if (deletedItemIds.has(childId)) {
            return null; // Skip processing if this child item is marked as deleted
          }

          const childItem = {
            ...item,
            id: childId,
            parentId,
            itemDescription: childDescription,
          };

          // Apply change sets to child items (manual elements won't have changesets, so this safely does nothing for them)
          this.applyChangeSetToItem(childItem, changeSetMap.get(childItem.id), psetDefMap);

          // Propagate itemType from parent to ALL child elements (both 3D and manual)
          // This ensures manual elements inherit parent itemType changes
          this.propagateItemTypeChangeToChildElement(childItem, changeSetMap);

          return childItem;
        })
        .filter((item) => item !== null);

      // Guard: Skip header creation if all children were deleted/filtered out
      if (childItems.length === 0) {
        return; // No valid children, skip this group entirely
      }

      // Add child items to result
      result.push(...childItems);

      const headerRecord = this.createHeaderRecord(childItems, groupKey, modelId);
      // Add header to headerRecords for later change set application
      headerRecords.push(headerRecord);
    });

    // Apply change sets to header records
    // Custom properties are only ever changeset-saved at the header (item) level,
    // so customPropertiesMap is passed here and not for child elements.
    headerRecords.forEach((header) => {
      this.applyChangeSetToItem(header, changeSetMap.get(header.id), psetDefMap, customPropertiesMap);
    });
    result.push(...headerRecords);
    return result;
  }

  /**
   * Propagates itemType changes from parent to child elements
   * @param childItem The child element item to update with parent's itemType
   * @param changeSetMap Map of change sets indexed by item ID
   * @description Ensures child items inherit itemType changes from their parent elements
   */
  private propagateItemTypeChangeToChildElement(
    childItem: ConnectFileItem,
    changeSetMap: Map<string, ChangeSetDetails>
  ): void {
    // Get parent change set directly using the child's parentId
    const parentId = childItem.parentId;

    // Get parent change set using the parentId
    const parentChangeSet = changeSetMap.get(parentId);

    // Extract parent itemType change value if it exists
    const parentItemTypeChange = parentChangeSet?.changesets?.find((cs) => cs.fieldName === 'itemType')?.value;

    // Always set child itemType from parent if parent has an itemType change
    if (parentItemTypeChange !== undefined) {
      childItem.itemType = parentItemTypeChange;
    }
  }

  /**
   * Creates a parent/header record from a group of child items
   * @param childItems Array of child items belonging to the same group
   * @param groupKey The composite key identifying this group
   * @param modelId Model ID to assign to the header record
   * @returns A new ConnectFileItem representing the header/parent for the group
   */
  private createHeaderRecord(childItems: ConnectFileItem[], groupKey: string, modelId: string): ConnectFileItem {
    const firstItem = childItems[0];
    const aggregatedResult = this.aggregateItemProperties(childItems);

    // Determine connectFileId: prioritize 3D elements over manual elements (manual elements have null connectFileId)
    const connectFileId =
      childItems.find((item) => item.origin !== OriginType.manual)?.connectFileId || firstItem.connectFileId;

    // Check if all child items have the same origin
    const hasMixedOrigins = childItems.some((item) => item.origin !== firstItem.origin);
    const origin = hasMixedOrigins ? OriginType.varies : firstItem.origin;
    const resolvedSourceFileId = resolveParentSourceFileId(childItems);

    // Create the base header record with aggregated properties
    const headerRecord: ConnectFileItem = {
      id: modelId ? `${modelId}_${groupKey}` : groupKey,
      parentId: null,
      itemDescription: groupKey,
      itemType: firstItem.itemType,
      connectFileId,
      origin,
      estimateId: firstItem.estimateId,
      jobModelId: modelId || firstItem.jobModelId,
      sourceFileId: resolvedSourceFileId,
      ...aggregatedResult.aggregatedProperties,
    };

    return headerRecord;
  }

  /**
   * Creates a lookup map for change sets indexed by their ID
   * @param changeSetDetails Array of change set details to index
   * @returns Map of change sets with O(1) lookup by ID
   */
  private buildChangeSetMap(changeSetDetails: ChangeSetDetails[]): Map<string, ChangeSetDetails> {
    const map = new Map<string, ChangeSetDetails>();
    changeSetDetails?.forEach((cs) => cs?.id && map.set(cs.id, cs));
    return map;
  }
  /**
   * Applies change set modifications to a ConnectFileItem
   * @param item The ConnectFileItem to update with changes
   * @param changeSet The change set containing modifications to apply
   * @param psetDefMap Map of property definitions for type information
   * @param customPropertiesMap Map of custom property ID → definition, used to resolve property type when the changeset
   * fieldName is a custom property. Only applicable at header (item) level, since element-level custom
   * property edits are saved directly to the PSet service rather than via changesets.
   * @description Handles both primitive fields and property detail objects differently
   */
  private applyChangeSetToItem(
    item: ConnectFileItem,
    changeSet: ChangeSetDetails | undefined,
    psetDefMap: Map<string, PsetDefinition>,
    customPropertiesMap?: Map<string, PsetDefinition>
  ): void {
    if (!changeSet?.changesets?.length) {
      return;
    }

    for (const change of changeSet.changesets) {
      if (!change) continue;

      const fieldName = change.fieldName;

      // Custom properties (header-level only) take precedence over model pset definitions
      const customPropDef = customPropertiesMap?.get(fieldName);
      const propertyType = customPropDef ? customPropDef.propertyType : psetDefMap.get(fieldName)?.propertyType;

      // Determine if this field is quantitative based on property type
      const isQuantitative = this.isQuantitativeProperty(fieldName, propertyType);

      // Only convert to number if it's a quantitative property AND the value is not empty
      let value: string | number = change.value;
      if (isQuantitative && change.value !== '' && change.value != null && !isNaN(Number(change.value))) {
        value = Number(change.value);
      }

      // Special handling for PRIMITIVE_FIELDS
      if (PRIMITIVE_FIELDS.includes(fieldName)) {
        item[fieldName] = value;
        continue;
      }

      // For other fields, handle as PropertyDetail objects
      if (!item[fieldName]) {
        // Create new PropertyDetail if it doesn't exist
        item[fieldName] = {
          value,
          isManuallyEdited: true,
          quantityTakeoffId: null,
          annotationId: null,
          hasAnnotation: false,
          originalValue: null,
          propertyType: propertyType ?? null,
        } as PropertyDetail;
      } else if (typeof item[fieldName] === 'object') {
        // Update existing PropertyDetail
        const property = item[fieldName] as PropertyDetail;
        const existingValue = property.value;
        property.value = value;
        property.isManuallyEdited = true;
        property.originalValue = existingValue;
      }
    }
  }

  /**
   * Aggregates properties across multiple ConnectFileItems for a header record
   * @param items Array of ConnectFileItems to aggregate properties from
   * @returns Object containing aggregated property values with full PropertyDetail objects
   * @description Sums numeric properties and determines consistent values for non-numeric properties
   * @remarks This method is primarily intended for initial data processing when creating new parent items.
   * Uses two-step aggregation: (1) Discover fields dynamically, (2) Aggregate with awareness of missing fields.
   */
  aggregateItemProperties(items: ConnectFileItem[]): AggregatedPropertyDetails {
    const totalRowCount = items.length;

    // Collect property values from all items
    const defaultFieldsToInclude = ['count'];
    const propertyValuesMap = this.collectPropertyValues(items, defaultFieldsToInclude);

    // Aggregate the collected values
    const aggregatedProperties = this.aggregatePropertyValues(propertyValuesMap, totalRowCount, true);

    return { aggregatedProperties };
  }

  /**
   * Collects property values from an array of `ConnectFileItem` objects, organizing them into a map keyed by property name.
   *
   * @param items - The array of `ConnectFileItem` objects to process.
   * @param defaultFieldsToInclude - The list of default field names to include even if they are in the default fields list.
   * @returns A `PropertyValuesMap` where each key is a property name and the value is an array of property detail objects.
   * @remarks This method dynamically discovers fields from the data rather than pre-populating all possible fields.
   * Only fields that exist in at least one item are included in the map.
   */
  private collectPropertyValues(items: ConnectFileItem[], defaultFieldsToInclude: string[]): PropertyValuesMap {
    const propertyValuesMap: PropertyValuesMap = {};

    // Step 1: Discover all unique fields across all items (dynamic field discovery)
    const fieldsToProcess = new Set<string>();
    for (const item of items) {
      for (const key in item) {
        // Skip default fields unless explicitly included
        if (DEFAULT_CONNECT_FILE_ITEM_FIELDS.includes(key) && !defaultFieldsToInclude.includes(key)) continue;
        fieldsToProcess.add(key);
      }
    }

    // Step 2: For each discovered field, collect values from items that have it
    for (const key of fieldsToProcess) {
      propertyValuesMap[key] = [];

      for (const item of items) {
        const value = item[key];

        // Only process if the field exists in this item
        if (value !== undefined) {
          // Check if it's a PropertyDetail object
          if (value && typeof value === 'object' && 'value' in value && (key === 'count' || 'propertyType' in value)) {
            const clonedProperty = { ...value };
            clonedProperty.isManuallyEdited = false; // Reset manual edit flag from child items
            clonedProperty.hasAnnotation = false; // Reset annotation flag from child items
            clonedProperty.annotationId = null; // Clear annotation ID from child items
            clonedProperty.quantityTakeoffId = null; // Clear quantity takeoff ID from child items
            clonedProperty.drawingId = null; // Clear drawing ID from child items
            propertyValuesMap[key].push(clonedProperty);
          } else {
            // Create a PropertyDetail-like object for consistency
            propertyValuesMap[key].push({
              value: value,
              propertyType: null,
            });
          }
        }
        // Note: If the field doesn't exist in this item (value === undefined),
        // we intentionally don't add anything. This is how we track "missing" fields.
      }
    }

    return propertyValuesMap;
  }

  /**
   * Aggregates property values from a map of property keys to arrays of property details.
   *
   * @param propertyValuesMap - A map where each key corresponds to a property and its value is an array of property details.
   * @param totalRowCount - Total number of rows in the group being aggregated (needed to detect missing fields).
   * @param returnEntirePropertyDetail - If `true`, returns the entire aggregated property detail object; otherwise, returns only the aggregated value.
   * @returns An object mapping property keys to either the aggregated property detail or the aggregated value.
   * @remarks Step 2 of two-step aggregation: For each discovered field, aggregate values with awareness of missing fields.
   */
  private aggregatePropertyValues(
    propertyValuesMap: PropertyValuesMap,
    totalRowCount: number,
    returnEntirePropertyDetail: boolean
  ): { [key: string]: any } {
    const aggregatedProperties: { [key: string]: any } = {};

    // Step 3: Process each discovered field
    for (const key in propertyValuesMap) {
      const values = propertyValuesMap[key];
      if (values.length === 0) continue;

      // Determine field type and aggregate accordingly
      if (this.isQuantitativeProperty(key, values[0].propertyType)) {
        // Quantitative properties: Sum all existing values
        aggregatedProperties[key] = returnEntirePropertyDetail
          ? this.aggregateQuantitativeProperty(values)
          : this.aggregateQuantitativeProperty(values).value;
      } else {
        // Descriptive properties: Check for consistency AND field presence
        aggregatedProperties[key] = returnEntirePropertyDetail
          ? this.aggregateDescriptiveProperty(values, totalRowCount)
          : this.aggregateDescriptiveProperty(values, totalRowCount).value;
      }
    }

    return aggregatedProperties;
  }

  /**
   * Determines if a property is quantitative (should be summed)
   * @param key Property key
   * @param propertyType The property's type
   * @returns True if the property should be treated as a numeric value to sum
   * @private
   */
  private isQuantitativeProperty(key: string, propertyType: PropertyType | null): boolean {
    return (
      propertyType === PropertyType.LengthMeasure ||
      propertyType === PropertyType.AreaMeasure ||
      propertyType === PropertyType.VolumeMeasure ||
      propertyType === PropertyType.Count ||
      key === 'count' // Count is always treated as a summable numeric property
    );
  }

  /**
   * Aggregates a quantitative property by summing all values
   * @param values Array of property values to aggregate
   * @returns Aggregated PropertyDetail with summed value
   * @private
   */
  private aggregateQuantitativeProperty(values: PropertyDetail[]): PropertyDetail {
    const sum = values.reduce((acc, v) => acc + this.parseCountValue(v.value), 0);
    return { ...values[0], value: sum };
  }

  /**
   * Determines whether a property value should be treated as "no value" for aggregation purposes.
   * @param value The raw property value to check
   * @returns True if the value is null, undefined, or an empty/whitespace-only string
   * @private
   */
  private isBlankPropertyValue(value: unknown): boolean {
    return value === null || value === undefined || (typeof value === 'string' && value.trim() === '');
  }

  /**
   * Aggregates a descriptive property by checking for value consistency AND field presence
   * @param values Array of property values to aggregate
   * @param totalRowCount Total number of rows in the group being aggregated
   * @returns Aggregated PropertyDetail with consistent value, empty value, or "Varies"
   * @private
   * @remarks This method now correctly handles the case where some rows are missing the field entirely.
   * Example: If 2 rows have "Level 1" and 1 row is missing the field, result is "Varies" (not "Level 1")
   */
  private aggregateDescriptiveProperty(values: PropertyDetail[], totalRowCount: number): PropertyDetail {
    // If every row that has this property present is blank (empty string, whitespace-only, null,
    // or undefined), there's no real conflicting data — even if some other rows are missing the
    // property entirely. Treat this as "no value" rather than "Varies".
    // This handles cases like: ["", null, "  "] -> "" and [missing, "", missing] -> ""
    if (values.every((v) => this.isBlankPropertyValue(v.value))) {
      return { ...values[0], value: '' };
    }

    const existingValueCount = values.length;

    // Check if all rows in the group have this field
    const allRowsHadField = existingValueCount === totalRowCount;

    // If not all rows have this field, result is "Varies"
    // This handles the case: ["Level 1", missing] -> "Varies"
    if (!allRowsHadField) {
      return { ...values[0], value: 'Varies' };
    }

    // Get unique values
    const uniqueValues = new Set(values.map((v) => v.value));
    const uniqueValueCount = uniqueValues.size;

    // If multiple unique values exist, result is "Varies"
    // This handles the case: ["Level 1", "Level 2"] -> "Varies"
    if (uniqueValueCount > 1) {
      return { ...values[0], value: 'Varies' };
    }

    // If exactly one unique value and all rows have the field, return that value
    // This handles the case: ["Level 1", "Level 1", "Level 1"] -> "Level 1"
    if (uniqueValueCount === 1) {
      return { ...values[0], value: values[0].value };
    }

    // No values exist at all (shouldn't happen if values.length > 0, but defensive)
    return { ...values[0], value: null };
  }

  /**
   * Recomputes aggregated property values from a set of elements for updating an existing parent item
   * @param elements Array of child ConnectFileItems to aggregate properties from
   * @returns Object containing computed values that can be applied to parent properties
   * @remarks Uses two-step aggregation to correctly handle cases where some elements are missing certain fields.
   * Example: If 2 elements have "Level 1" for Level and 1 element is missing the Level field entirely,
   * the result will be "Varies" (not "Level 1").
   */
  recomputeItemPropertiesFromElements(elements: ConnectFileItem[]): RecomputedPropertyValues {
    // Early return for empty elements
    if (!elements?.length) {
      return { propertyValues: {} };
    }

    const totalRowCount = elements.length;
    const defaultFieldsToInclude = ['count', 'origin'];

    // Step 1: Collect property values
    const propertyValuesMap = this.collectPropertyValues(elements, defaultFieldsToInclude);

    // Step 2: Compute simplified property values for parent update
    const propertyValues = this.aggregatePropertyValues(propertyValuesMap, totalRowCount, false);

    // Step 3: Recompute the source ID from child elements
    const resolvedSourceFileId = resolveParentSourceFileId(elements);
    propertyValues[SOURCE_FILE_ID_KEY] = resolvedSourceFileId;

    return { propertyValues };
  }

  /**
   * Separates ConnectFileItems into parent and child categories based on parentId
   * @param items Array of ConnectFileItems to segregate
   * @returns Object containing separate arrays for parent and child items
   * @description Parent items have null/undefined parentId, child items have a valid parentId
   */
  segregateItemsByParentId(items: ConnectFileItem[]): SegregatedConnectFileItems {
    if (!items || items.length === 0) {
      return { parentItems: [], childItems: [] };
    }

    // Filter items into parent and child categories
    const parentItems = items.filter((item) => item.parentId === null || item.parentId === undefined);
    const childItems = items.filter((item) => item.parentId !== null && item.parentId !== undefined);

    return { parentItems, childItems };
  }
  /**
   * Filters ConnectFileItems by IFC class name and assigns itemType based on industry mappings
   * @param items Array of ConnectFileItems to filter and classify
   * @param estimateIndustry The industry type used to determine applicable item type mappings
   * @param selectedItemTypes Array of itemType values to include in results (optional filter)
   * @returns Filtered array of ConnectFileItems with itemType assigned based on IFC class classification
   * @description Classifies items by their ifcClassName using industry-specific mappings and optionally
   * filters to only include items matching the selected types. Items with unrecognized IFC classes
   * are classified as 'other'.
   */
  filterAndClassifyItemsByIfcClass(
    items: ConnectFileItem[],
    estimateIndustry: string,
    selectedItemTypes: string[] | null | undefined
  ): ConnectFileItem[] {
    if (!items?.length) return [];

    const applicableItemTypes = getItemTypesByIndustry(estimateIndustry);
    const ifcClassToItemTypesMap = getIfcClassNamesMapByItemTypes(applicableItemTypes);

    return items.reduce<ConnectFileItem[]>((result, item) => {
      const ifcClassName = this.resolveIfcClassName(item);

      // Exclude non-geometric elements (grids, annotations, etc.) that lack physical dimensions
      if (ifcClassName && EXCLUDED_NON_GEOMETRIC_IFC_CLASSES.has(ifcClassName)) {
        return result;
      }

      const matchedTypes = this.getMatchingItemTypes(ifcClassName, ifcClassToItemTypesMap, selectedItemTypes);

      if (matchedTypes.length > 0) {
        result.push({ ...item, itemType: matchedTypes[0] });
      }

      return result;
    }, []);
  }

  /**
   * Resolves the IFC class name for an item, falling back to constructed name from Common Type and File Format
   * @param item The ConnectFileItem to resolve the IFC class name for
   * @returns Lowercased IFC class name or undefined if not resolvable
   */
  private resolveIfcClassName(item: ConnectFileItem): string | undefined {
    if (item.ifcClassName) {
      return item.ifcClassName.toLowerCase();
    }

    const commonType = item['Common Type,Reference Object'];
    const fileFormat = item['File Format,Reference Object'];

    return commonType && fileFormat ? `${fileFormat}${commonType}`.toLowerCase() : undefined;
  }

  /**
   * Gets matching item types for an IFC class name, filtered by selected types
   * @param ifcClassName The resolved IFC class name to look up
   * @param ifcClassToItemTypesMap Map of IFC class names to their corresponding item types
   * @param selectedItemTypes Optional filter for specific item types
   * @returns Array of matching item types (may be empty if filtered out)
   */
  private getMatchingItemTypes(
    ifcClassName: string | undefined,
    ifcClassToItemTypesMap: Map<string, string[]>,
    selectedItemTypes: string[] | null | undefined
  ): string[] {
    const itemTypes =
      ifcClassName && ifcClassToItemTypesMap.has(ifcClassName) ? ifcClassToItemTypesMap.get(ifcClassName)! : ['other'];

    return selectedItemTypes?.length ? itemTypes.filter((type) => selectedItemTypes.includes(type)) : itemTypes;
  }

  /**
   * Safely parses count values that may be in different formats
   * @param countValue Value to parse, which could be a number, string, or other type
   * @returns Parsed numeric value, or 0 if the value couldn't be parsed as a number
   * @description Handles type coercion for count values that might come in different formats
   */
  private parseCountValue(countValue: unknown): number {
    if (typeof countValue === 'number') {
      return countValue;
    }

    if (typeof countValue === 'string') {
      // Try to parse the string as a number
      const parsed = parseFloat(countValue);
      // Return the parsed number if valid, otherwise 0
      return isNaN(parsed) ? 0 : parsed;
    }

    // For null, undefined, or any other type
    return 0;
  }
}
