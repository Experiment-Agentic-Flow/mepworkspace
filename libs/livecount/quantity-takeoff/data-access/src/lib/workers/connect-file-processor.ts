/**
 * Connect file Data Processor
 * Handles connect file data processing tasks like grouping and merging
 */

import { Injectable } from '@angular/core';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { SegregatedConnectFileItems } from '../models/data-processor';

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
  groupItemsWithAggregation(
    connectFileItems: ConnectFileItem[],
    groupBy: Array<keyof ConnectFileItem>,
    modelId: string
  ): ConnectFileItem[] {
    // Early return if no data
    if (!connectFileItems?.length) {
      return [];
    }

    // Group items by composite key
    const groups = this.groupItemsByCompositeKey(connectFileItems, groupBy, modelId);

    // Create result array with headers and children
    return this.createHeadersAndChildItems(groups, modelId);
  }

  /**
   * Groups items by composite key fields
   * @param items Items to group
   * @param groupBy Fields to group by
   * @param modelId Model ID to assign
   * @returns Map of grouped items by composite key
   */
  private groupItemsByCompositeKey(
    items: ConnectFileItem[],
    groupBy: Array<keyof ConnectFileItem>,
    modelId: string
  ): Map<string, ConnectFileItem[]> {
    const groups = new Map<string, ConnectFileItem[]>();

    items.forEach((item) => {
      // Create composite key from all groupBy fields
      const compositeKey = groupBy.map((field) => item[field] || '').join(' - ');

      // Set the group in the map
      if (!groups.has(compositeKey)) {
        groups.set(compositeKey, []);
      }

      // Add model ID
      const itemWithModelId = modelId ? { ...item, jobModelId: modelId } : item;

      // Add to group
      groups.get(compositeKey).push(itemWithModelId);
    });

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

    // Use Set for O(1) lookups instead of array.includes() which is O(n)
    const typeSet = new Set(selectedItemTypes);

    return items.filter(item => typeSet.has(item.itemType));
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
