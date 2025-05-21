/**
 * Connect file Data Processor
 * Handles connect file data processing tasks like grouping and merging
 */

import { Injectable } from '@angular/core';
import { ConnectFileItem } from '../models/connect-file-data.interface';

@Injectable({
  providedIn: 'root',
})
export class ConnectFileProcessor {
  /**
   * Groups ConnectFileItems by specified fields and creates header records with aggregated values
   * @param connectFileItems The connect file items to group
   * @param groupBy Array of fields to group by (composite key)
   * @returns Flat array of ConnectFileItems with parent-child relationships
   */
  groupItemsWithAggregation(connectFileItems: ConnectFileItem[], groupBy: string[]): ConnectFileItem[] {
    // Early return if no grouping fields or no data
    if (groupBy.length === 0 || !connectFileItems?.length) {
      return connectFileItems;
    }

    // Group items by composite key
    const groups = new Map<string, ConnectFileItem[]>();

    // Populate the map with grouped items
    connectFileItems.forEach((item) => {
      // Create composite key from all groupBy fields
      const compositeKey = groupBy.map((field) => item[field] || 'unknown').join(' - ');

      

      // Set the group in the map
      if (!groups.has(compositeKey)) {
        groups.set(compositeKey, []);
      }

      // Get existing group or create a new one
      groups.get(compositeKey).push(item);
      
    });

    // Create result array with headers and children
    const result: ConnectFileItem[] = [];

    // Process each group in the Map
    groups.forEach((items, compositeKey) => {
      const firstItem = items[0];

      // Calculate total count using reduce
      const totalCountValue = items.reduce((sum, item) => {
        return sum + (item.count ? this.parseCountValue(item.count.value) : 0);
      }, 0);

      // Create header record
      const headerRecord: ConnectFileItem = {
        id: compositeKey,
        itemType: firstItem.itemType,
        referenceId: firstItem.referenceId,
        origin: firstItem.origin,
        count: { value: totalCountValue },
        parentId: null,
        itemDescription: compositeKey,
      };

      // Map child items with parent reference
      const childItems = items.map((item, index) => ({
        ...item,
        parentId: compositeKey,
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
   * @returns An object containing parent items (parentId is null) and child items (parentId is not null)
   */
  segregateItemsByParentId(items: ConnectFileItem[]): {
    parentItems: ConnectFileItem[];
    childItems: ConnectFileItem[];
  } {
    if (!items || items.length === 0) {
      return { parentItems: [], childItems: [] };
    }

    // Filter items into parent and child categories
    const parentItems = items.filter((item) => item.parentId === null || item.parentId === undefined);
    const childItems = items.filter((item) => item.parentId !== null && item.parentId !== undefined);

    return { parentItems, childItems };
  }

  /**
   * Filters ConnectFileItems by a given parentId
   * @param items The ConnectFileItem array to filter
   * @param parentId The parentId to match
   * @returns An array of ConnectFileItems with the specified parentId
   */
  getItemsByParentId(items: ConnectFileItem[], parentId: string | null): ConnectFileItem[] {
    if (!items || items.length === 0) {
      return [];
    }

    return items.filter((item) => item.parentId === parentId);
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
