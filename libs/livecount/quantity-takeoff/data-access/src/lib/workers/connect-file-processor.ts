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
  SegregatedConnectFileItems,
} from '../models/data-processor';
import { getCovertedPropertyValue, getUnitForPropertyType } from '../utils/unit-conversion.util';
import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ChangeSetDetails } from '../models/change-set-details';
import { DEFAULT_CONNECT_FILE_ITEM_FIELDS, PRIMITIVE_FIELDS } from '../constants/connect-file.constants';

@Injectable({
  providedIn: 'root',
})
export class ConnectFileProcessor {
  /**
   * Converts and aggregates ConnectFileItems by specified fields
   * @param connectFileItems The connect file items to group
   * @param groupBy Array of fields to group by (composite key)
   * @param modelId ID of the model to assign to the jobModelId field
   * @returns Flat array of ConnectFileItems with parent-child relationships
   */
  convertAndAggregateItemsByGroup(processingRequest: ConnectFileProcessingRequest): ConnectFileItem[] {
    // Early return if no data
    if (!processingRequest.Items?.length) {
      return [];
    }

    // Prepare psetDefinitions for lookup
    const psetDefMap = new Map(
      processingRequest.psetDefinitions.map((pset) => [`${pset.propertyName},${pset.pSetName}`, pset])
    );

    // Group items by composite key
    const groups = this.normalizeUnitsAndGroupItemsByProperties(processingRequest, psetDefMap);

    // Create result array with headers and children
    return this.createHeadersAndChildItems(groups, processingRequest, psetDefMap);
  }

  /**
   * Converts and groups ConnectFileItems by composite key based on specified fields
   * @param items The connect file items to process
   * @param groupBy Array of fields to group by (composite key)
   * @param modelId ID of the model to assign to the jobModelId field
   * @param isMetricJob Whether the job is metric or imperial
   * @param psetDefinitions Pset definitions for property conversion
   * @returns Map of grouped items by composite key
   */
  private normalizeUnitsAndGroupItemsByProperties(
    processingRequest: ConnectFileProcessingRequest,
    psetDefMap: Map<string, PsetDefinition>
  ): Map<string, ConnectFileItem[]> {
    let groups = new Map<string, ConnectFileItem[]>();

    for (const item of processingRequest.Items) {
      const convertedItem = this.convertItemPropertyValues(item, processingRequest.isMetricJob, psetDefMap);
      groups = this.addItemToGroup(convertedItem, processingRequest.groupBy, processingRequest.modelId, groups);
    }

    // Group converted items by composite key
    return groups;
  }

  /** Converts item property values based on pset definitions
   * @param item The ConnectFileItem to convert
   * @param isMetricJob Whether the job is metric or imperial
   * @param psetDefinitionMap Map of pset definitions for property conversion
   * @returns Converted ConnectFileItem with updated property values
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
   * Adds an item to the appropriate group based on its composite key
   * @param item The ConnectFileItem to group
   * @param groupBy Array of fields to group by
   * @param modelId Model ID to assign to the jobModelId field
   * @returns Map of grouped items by composite key
   */
  private addItemToGroup(
    item: ConnectFileItem,
    groupBy: Array<keyof ConnectFileItem>,
    modelId: string,
    groups: Map<string, ConnectFileItem[]>
  ): Map<string, ConnectFileItem[]> {
    // Create composite key from all groupBy fields
    const compositeKey = groupBy.map((field) => (item[field] ? item[field].value : '')).join(' - ');

    // Set the group in the map
    if (!groups.has(compositeKey)) {
      groups.set(compositeKey, []);
    }

    // const estimateId = this.estimatesApi.selectedEstimateId();

    // Add model ID and estimate ID to the item
    const itemWithModelId = modelId ? { ...item, jobModelId: modelId } : item;

    // Add to group
    groups.get(compositeKey).push(itemWithModelId);
    return groups;
  }

  /**
   * Creates header records and child items for each group with optimized change set application
   * @param groups Grouped items by composite key
   * @param processingRequest The request containing fields to process Items such as groupBy fields, model ID, Manual Takeoff Data, etc.
   * @param psetDefMap Map of property definitions
   * @returns Flat array with header and child items
   */
  private createHeadersAndChildItems(
    groups: Map<string, ConnectFileItem[]>,
    processingRequest: ConnectFileProcessingRequest,
    psetDefMap: Map<string, PsetDefinition>
  ): ConnectFileItem[] {
    // Early return for empty data
    if (!groups.size) {
      return [];
    }
    const changeSetDetails = processingRequest.changeSetDetails || [];
    const manualTakeoffData = processingRequest.manualTakeoffData || [];
    const modelId = processingRequest.modelId || null;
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

    //push manual takeoff elements
    result.push(...manualTakeoffData.filter((item) => item.parentId));
    //push manual takeoff Items
    headerRecords.push(...manualTakeoffData.filter((item) => !item.parentId));

    // Process each group once
    groups.forEach((items, groupKey) => {
      const parentId = modelId ? `${modelId}_${groupKey}` : groupKey;
      if (deletedItemIds.has(parentId)) {
        return; // Skip processing if this group is marked as deleted
      }
      // Process child items
      const childItems = items
        .map((item, index) => {
          const childId = modelId ? `${modelId}_${item.id}` : item.id;
          if (deletedItemIds.has(childId)) {
            return null; // Skip processing if this child item is marked as deleted
          }
          const childItem = {
            ...item,
            id: childId,
            parentId,
            itemDescription: `${groupKey} (${index + 1})`,
          };

          // Apply change set to child item inline
          this.applyChangeSetToItem(childItem, changeSetMap.get(childItem.id), psetDefMap);

          // Propagate itemType from parent to child using the change set map
          this.propagateItemTypeChangeToChildElement(childItem, changeSetMap);

          return childItem;
        })
        .filter((item) => item !== null);
      // Add child items to result
      result.push(...childItems);

      const headerRecord = this.createHeaderRecord(childItems, groupKey, modelId);
      // Add header to headerRecords for later change set application
      headerRecords.push(headerRecord);
    });

    // Apply change sets to header records
    headerRecords.forEach((header) => {
      this.applyChangeSetToItem(header, changeSetMap.get(header.id), psetDefMap);
    });
    result.push(...headerRecords);
    return result;
  }

  /**
   * Propagates itemType from parent to child element item if applicable
   * Child itemType is always inherited from parent when parent itemType changes
   *
   * @param childItem The child element item to update
   * @param changeSetMap Map of change sets by item ID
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

  private createHeaderRecord(childItems: ConnectFileItem[], groupKey: string, modelId: string): ConnectFileItem {
    const firstItem = childItems[0];
    const aggregatedProperties = this.aggregateItemProperties(childItems);
    return {
      id: modelId ? `${modelId}_${groupKey}` : groupKey,
      parentId: null,
      itemDescription: groupKey,
      itemType: firstItem.itemType,
      referenceId: firstItem.referenceId,
      origin: firstItem.origin,
      count: { value: aggregatedProperties.totalCountValue },
      estimateId: firstItem.estimateId,
      jobModelId: modelId || firstItem.jobModelId,
      ...aggregatedProperties.otherAggregatedProperties,
    };
  }

  private buildChangeSetMap(changeSetDetails: ChangeSetDetails[]): Map<string, ChangeSetDetails> {
    const map = new Map<string, ChangeSetDetails>();
    changeSetDetails?.forEach((cs) => cs?.id && map.set(cs.id, cs));
    return map;
  }
  /**
   * Applies a change set to a single item (helper method to avoid redundant code)
   * @param item The item to update
   * @param changeSet The change set to apply
   * @param psetDefMap Map of property definitions
   */
  private applyChangeSetToItem(
    item: ConnectFileItem,
    changeSet: ChangeSetDetails | undefined,
    psetDefMap: Map<string, PsetDefinition>
  ): void {
    if (!changeSet?.changesets?.length) {
      return;
    }

    for (const change of changeSet.changesets) {
      if (!change) continue;

      const fieldName = change.fieldName;
      const value = isNaN(Number(change.value)) ? change.value : Number(change.value);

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
          propertyType: psetDefMap.has(fieldName) ? psetDefMap.get(fieldName)?.propertyType : null,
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
   * Aggregates item properties from a list of ConnectFileItems
   * @param items The ConnectFileItems to aggregate
   * @returns An object with aggregated property details and total count value
   */
  aggregateItemProperties(items: ConnectFileItem[]): AggregatedPropertyDetails {
    const propertyValuesMap: PropertyValuesMap = {};
    let totalCountValue = 0;

    // Single pass: sum count and collect property values
    for (const item of items) {
      totalCountValue += item.count ? this.parseCountValue(item.count.value) : 0;
      for (const key in item) {
        if (DEFAULT_CONNECT_FILE_ITEM_FIELDS.includes(key)) continue;
        const value = item[key];
        if (value && typeof value === 'object' && 'propertyType' in value && 'value' in value) {
          if (!propertyValuesMap[key]) propertyValuesMap[key] = [];
          value.isManuallyEdited = false; // Reset manual edit flag from child items, so that the Item properties are not marked as manually edited
          propertyValuesMap[key].push(value);
        }
      }
    }

    // Aggregate other properties
    const otherAggregatedProperties: { [key: string]: PropertyDetail } = {};
    for (const key in propertyValuesMap) {
      const values = propertyValuesMap[key];
      if (values.length === 0) continue;
      const propertyType = values[0].propertyType;
      if (
        propertyType === PropertyType.LengthMeasure ||
        propertyType === PropertyType.AreaMeasure ||
        propertyType === PropertyType.VolumeMeasure
      ) {
        // Sum all values
        const sum = values.reduce((acc, v) => acc + (typeof v.value === 'number' ? v.value : 0), 0);
        otherAggregatedProperties[key] = { ...values[0], value: sum };
      } else {
        // For other types, check if all values are the same
        const firstVal = values[0].value;
        const allSame = !values.some((v) => v.value !== firstVal);
        otherAggregatedProperties[key] = { ...values[0], value: allSame ? firstVal : 'Varies' };
      }
    }

    return { totalCountValue, otherAggregatedProperties };
  }
  /**
   * Segregates ConnectFileItems into parent and child items based on parentId
   * @param items The ConnectFileItem array to segregate
   * @returns A SegregatedConnectFileItems object with parent items and child items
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
   * Filters items by selected item types
   * @param items The items to filter
   * @param selectedItemTypes Array of item types to filter by
   * @returns Filtered items based on selected item types
   */
  filterItemsByType(items: ConnectFileItem[], selectedItemTypes: string[] | null | undefined): ConnectFileItem[] {
    // Early return if no items
    if (!items?.length) return [];

    // Return all items if no filter types specified
    if (!selectedItemTypes?.length) return items;

    const typeSet = new Set(selectedItemTypes);

    return items.filter((item) => typeSet.has(item.itemType));
  }

  /**
   * Safely parse a count value that might be a number or string
   * @param countValue The value to parse
   * @returns A numeric value, or 0 if parsing failed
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
