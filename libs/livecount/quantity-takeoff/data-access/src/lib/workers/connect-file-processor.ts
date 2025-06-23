/**
 * Connect file Data Processor
 * Handles connect file data processing tasks like grouping and merging
 */

import { Injectable } from '@angular/core';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { SegregatedConnectFileItems } from '../models/data-processor';
import { convertQuantityValue } from '../utils/quantity-conversion.util';
import { DEFAULT_CONNECT_FILE_ITEM_FIELDS } from '../constants/constants';
import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';

@Injectable({
  providedIn: 'root',
})
export class ConnectFileProcessor {
  /**
   * Groups ConnectFileItems by specified fields and creates header records with aggregated values
   * @param connectFileItems The connect file items to group
   * @param groupBy Array of fields to group by (composite key)
   * @param modelId ID of the model to assign to the jobModelId field
   * @returns Flat array of ConnectFileItems with parent-child relationships
   */
  convertGroupAndAggregateItems(
    connectFileItems: ConnectFileItem[],
    groupBy: Array<keyof ConnectFileItem>,
    modelId: string,
    isMetricJob: boolean,
    psetDefinitions: PsetDefinition[]
  ): ConnectFileItem[] {
    // Early return if no data
    if (!connectFileItems?.length) {
      return [];
    }

    // Group items by composite key
    const groups = this.convertAndGroupItemsByCompositeKey(connectFileItems, groupBy, modelId, isMetricJob, psetDefinitions);

    // Create result array with headers and children
    return this.createHeadersAndChildItems(groups, modelId);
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
  private convertAndGroupItemsByCompositeKey(
    items: ConnectFileItem[],
    groupBy: Array<keyof ConnectFileItem>,
    modelId: string,
    isMetricJob: boolean,
    psetDefinitions: PsetDefinition[]
  ): Map<string, ConnectFileItem[]> {
    let groups = new Map<string, ConnectFileItem[]>();
    psetDefinitions = psetDefinitions.map((pset) => {
      return {
        id: `${pset.propertyName},${pset.pSetName}`,
        propertyType: pset.propertyType,
        pSetName: pset.pSetName,
        propertyName: pset.propertyName,
      };
    });

    if (!items || items.length === 0) {
      return groups;
    }
    // Prepare psetDefinitions for lookup
    const psetDefMap = new Map(psetDefinitions.map((pset) => [`${pset.propertyName},${pset.pSetName}`, pset]));

    items.forEach((item, index) => {
      // Convert item property values based on pset definitions
      items[index] = this.convertItemPropertyValues(item, isMetricJob, psetDefMap);
      groups = this.groupItemsByCompositeKey(items[index], groupBy, modelId, groups);
    });

    // Group converted items by composite key
    return groups;
  }

  /**   * Converts item property values based on pset definitions
   * @param item The ConnectFileItem to convert
   * @param isMetricJob Whether the job is metric or imperial
   * @param psetMap Map of pset definitions for property conversion
   * @returns Converted ConnectFileItem with updated property values
   * */
   private convertItemPropertyValues(
    item: ConnectFileItem,
    isMetricJob: boolean,
    psetMap: Map<string, PsetDefinition>
  ): ConnectFileItem {
    const converted: ConnectFileItem = { ...item };
    Object.keys(item).forEach((key) => {
      if (!DEFAULT_CONNECT_FILE_ITEM_FIELDS.includes(key)) {
        const value = item[key];
        const propertyDefinition = psetMap.get(key);
        let convertedValue = value;
        if (value && propertyDefinition) {
          let propertyType = propertyDefinition.propertyType;
          if (
            propertyType === PropertyType.LengthMeasure ||
            propertyType === PropertyType.AreaMeasure ||
            propertyType === PropertyType.VolumeMeasure
          ) {
            convertedValue = this.getCovertedPropertyValue(propertyType, value as number, isMetricJob);
          }

          converted[key] = {
            quantityTakeoffId: null,
            value: convertedValue,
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

  private getCovertedPropertyValue(propertyType: PropertyType, value: number, isMetricJob: boolean): number {
    let toUnit = '';
    let convertedValue: number;
    switch (propertyType) {
      case PropertyType.LengthMeasure:
        toUnit = isMetricJob ? 'm' : 'ft';
        break;
      case PropertyType.AreaMeasure:
        toUnit = isMetricJob ? 'm2' : 'ft2';
        break;
      case PropertyType.VolumeMeasure:
        toUnit = isMetricJob ? 'm3' : 'ft3';
        break;
      default:
        break;
    }
    ``;
    convertedValue = convertQuantityValue({
      value: value,
      toUnit,
      measureType: propertyType,
    });
    return convertedValue;
  }
  /**
   * Groups items by composite key fields
   * @param items Items to group
   * @param groupBy Fields to group by
   * @param modelId Model ID to assign
   * @returns Map of grouped items by composite key
   */
  private groupItemsByCompositeKey(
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
  private createHeadersAndChildItems(groups: Map<string, ConnectFileItem[]>, modelId: string): ConnectFileItem[] {
    const result: ConnectFileItem[] = [];

    groups.forEach((items, compositeKey) => {
      const firstItem = items[0];

      // Calculate total count
      const totalCountValue = items.reduce((sum, item) => {
        return sum + (item.count ? this.parseCountValue(item.count.value) : 0);
      }, 0);

      // Create header record
      const parentId = modelId ? `${modelId}_${compositeKey}` : compositeKey;

      const headerRecord: ConnectFileItem = {
        id: parentId,
        parentId: null,
        itemDescription: compositeKey,
        itemType: firstItem.itemType,
        referenceId: firstItem.referenceId,
        origin: firstItem.origin,
        count: { value: totalCountValue },
        estimateId: firstItem.estimateId,
        jobModelId: modelId || firstItem.jobModelId,
      };

      // Map child items with parent reference
      const childItems = items.map((item, index) => ({
        ...item,
        id: modelId ? `${modelId}_${item.id}` : item.id,
        parentId: parentId,
        itemDescription: `${compositeKey} (${index + 1})`,
      }));

      // Add header and children to result array
      result.push(headerRecord, ...childItems);
    });

    return result;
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
