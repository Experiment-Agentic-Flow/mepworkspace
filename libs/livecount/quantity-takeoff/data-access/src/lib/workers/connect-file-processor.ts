/**
 * Connect file Data Processor
 * Handles connect file data processing tasks like grouping and merging
 */

import { Injectable } from '@angular/core';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { AggregatedPropertyDetails, PropertyValuesMap, SegregatedConnectFileItems } from '../models/data-processor';
import { getCovertedPropertyValue } from '../utils/quantity-conversion.util';
import { DEFAULT_CONNECT_FILE_ITEM_FIELDS } from '../constants/constants';
import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ChangeSetDetails } from '../models/change-set-details';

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
  convertAndAggregateItemsByGroup(
    connectFileItems: ConnectFileItem[],
    groupBy: Array<keyof ConnectFileItem>,
    modelId: string,
    isMetricJob: boolean,
    psetDefinitions: PsetDefinition[],
    changeSetDetails: ChangeSetDetails[]
  ): ConnectFileItem[] {
    // Early return if no data
    if (!connectFileItems?.length) {
      return [];
    }

    // Prepare psetDefinitions for lookup
    const psetDefMap = new Map(psetDefinitions.map((pset) => [`${pset.propertyName},${pset.pSetName}`, pset]));

    // Group items by composite key
    const groups = this.normalizeUnitsAndGroupItemsByProperties(
      connectFileItems,
      groupBy,
      modelId,
      isMetricJob,
      psetDefMap
    );

    // Create result array with headers and children
    return this.createHeadersAndChildItems(groups, modelId, changeSetDetails, psetDefMap);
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
    items: ConnectFileItem[],
    groupBy: Array<keyof ConnectFileItem>,
    modelId: string,
    isMetricJob: boolean,
    psetDefMap: Map<string, PsetDefinition>
  ): Map<string, ConnectFileItem[]> {
    let groups = new Map<string, ConnectFileItem[]>();
    
    for (const item of items) {
      const convertedItem = this.convertItemPropertyValues(item, isMetricJob, psetDefMap);
      groups = this.addItemToGroup(convertedItem, groupBy, modelId, groups);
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

    // Add model ID
    const itemWithModelId = modelId ? { ...item, jobModelId: modelId } : item;

    // Add to group
    groups.get(compositeKey).push(itemWithModelId);
    return groups;
  }

  /**
   * Creates header records and child items for each group
   * @param groups Grouped items by composite key
   * @param modelId Model ID to assign
   * @returns Flat array with header and child items
   */
  private createHeadersAndChildItems(
    groups: Map<string, ConnectFileItem[]>,
    modelId: string,
    changeSetDetails: ChangeSetDetails[],
    psetDefMap: Map<string, PsetDefinition>
  ): ConnectFileItem[] {
    const result: ConnectFileItem[] = [];

    groups.forEach((items, compositeKey) => {
      const firstItem = items[0];
      const parentId = modelId ? `${modelId}_${compositeKey}` : compositeKey;

      // Map child items with parent reference
      const childItems = items.map((item, index) => ({
        ...item,
        id: modelId ? `${modelId}_${item.id}` : item.id,
        parentId: parentId,
        itemDescription: `${compositeKey} (${index + 1})`,
      }));
      // Apply change set details for child items first, so that they are updated before aggregation
      // This ensures that any manual edits in the change set for child Items are reflected in the aggregated properties
      this.applyChangeSetDetails(childItems, changeSetDetails, psetDefMap);

      const aggregatedProperties = this.aggregateItemProperties(childItems);
      // Create header record
      const headerRecord: ConnectFileItem = {
        id: parentId,
        parentId: null,
        itemDescription: compositeKey,
        itemType: firstItem.itemType,
        referenceId: firstItem.referenceId,
        origin: firstItem.origin,
        count: { value: aggregatedProperties.totalCountValue },
        estimateId: firstItem.estimateId,
        jobModelId: modelId || firstItem.jobModelId,
        ...aggregatedProperties.otherAggregatedProperties,
      };

      // Add header and children to result array
      result.push(headerRecord, ...childItems);
    });

    const headerRecords = result.filter((item) => item.parentId === null || item.parentId === undefined);
    this.applyChangeSetDetails(headerRecords, changeSetDetails, psetDefMap);
    return result;
  }

  /**
   * Applies change set details to ConnectFileItems
   * @param items The ConnectFileItems to update
   * @param changeSetDetails The change set details to apply
   * @param psetDefMap Map of pset definitions for property conversion
   */
  private applyChangeSetDetails(items: ConnectFileItem[], changeSetDetails: ChangeSetDetails[],  psetDefMap: Map<string, PsetDefinition>): void {
    if (!changeSetDetails || !changeSetDetails.length) {
      return;
    }
    for (const item of items) {
      // Find changeset for this item (by id)
      const changeSet = changeSetDetails?.find((cs) => cs.id === item.id);
      if (changeSet && changeSet.changesets && changeSet.changesets.length > 0) {
        // For each property in the changeset
        changeSet.changesets.forEach((change) => {
          if (change) {
            const fieldName = change.fieldName;
            const value = isNaN(Number(change.value)) ? change.value : Number(change.value);
            // Only update if isManuallyEdited is true
            if (!item[fieldName] || typeof item[fieldName] !== 'object') {
              // If property doesn't exist or is not an object, create it
              item[fieldName] = {
                value: value,
                isManuallyEdited: true,
                quantityTakeoffId: null,
                annotationId: null,
                hasAnnotation: false,
                originalValue: null,
                propertyType: psetDefMap.has(fieldName) ? psetDefMap.get(fieldName).propertyType : null,
              } as PropertyDetail;
            } else {
              const existingValue = item[fieldName].value;
              // Update value and isManuallyEdited flag
              item[fieldName].value = value;
              item[fieldName].isManuallyEdited = true;
              item[fieldName].originalValue = existingValue;
            }
          }
        });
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
          value.isManuallyEdited = false; // Reset manual edit flag from child items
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
