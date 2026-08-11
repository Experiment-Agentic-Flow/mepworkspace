/**
 * Connect file Data Processor
 * Handles connect file data processing tasks like grouping and merging
 */

import { Injectable } from '@angular/core';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import {
  AggregatedPropertyDetails,
  ConnectFileProcessingRequest,
  MergedItemClaimContext,
  PropertyValuesMap,
  RecomputedPropertyValues,
  SegregatedConnectFileItems,
} from '../models/data-processor';
import { getCovertedPropertyValue, getUnitForPropertyType } from '../utils/unit-conversion.util';
import {
  EXCLUDED_NON_GEOMETRIC_IFC_CLASSES,
  getIfcClassNamesMapByItemTypes,
  getItemTypesByIndustry,
  IMergedTakeoffItem,
  isQuantitativeProperty,
  OriginType,
  PsetDefinition,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';
import {
  MergePropertiesDetail,
  MergedPropertySourceDetail,
  MergePropertiesSourceType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { ChangeSetDetails } from '../models/change-set-details';
import { invisibleUnicodeText } from '@hcworkspace/livecount/quantity-takeoff/model';
import {
  DEFAULT_CONNECT_FILE_ITEM_FIELDS,
  DEFAULT_CONNECT_FILE_ITEM_FIELDS_SET,
  PRIMITIVE_FIELDS,
} from '../constants/connect-file.constants';
import {
  resolveParentSourceFileId,
  SOURCE_FILE_ID_KEY,
  groupItemsByParentId,
} from '../utils/connect-file-processor.utils';

@Injectable({
  providedIn: 'root',
})
export class ConnectFileProcessor {
  /**
   * Processes connect file items by normalizing units, grouping, and applying change sets
   * @param processingRequest Object containing items to process, grouping criteria, model ID, and other processing parameters
   * @returns Flat array of ConnectFileItems with parent-child relationships and applied change sets
   */
  convertAndAggregateItemsByGroup(
    processingRequest: ConnectFileProcessingRequest,
    claimContext?: MergedItemClaimContext
  ): ConnectFileItem[] {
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
    const customPropertiesMap = new Map((processingRequest.customPropertyDefinitions ?? []).map((cp) => [cp.id, cp]));

    // Prepare merge property definitions for O(1) lookup by ID
    const mergePropertiesMap = new Map((processingRequest.mergeProperties ?? []).map((mp) => [mp.id, mp]));

    // Group items by composite key
    const groups = this.normalizeUnitsAndGroupItemsByProperties(
      processingRequest,
      psetDefMap,
      customPropertiesMap,
      claimContext
    );

    // Create result array with headers and children
    return this.createHeadersAndChildItems(
      groups,
      processingRequest.modelId,
      processingRequest.changeSetDetails,
      psetDefMap,
      customPropertiesMap,
      mergePropertiesMap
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
    customPropertiesMap: Map<string, PsetDefinition>,
    claimContext?: MergedItemClaimContext
  ): Map<string, ConnectFileItem[]> {
    const groups = new Map<string, ConnectFileItem[]>();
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
        // Convert properties in place and group 3D elements
        this.convertItemPropertyValues(item, processingRequest.isMetricJob, psetDefMap);
        // Apply custom property values from PSet service
        this.applyCustomPropertyValues(item, customPropsDataMap, customPropertiesMap, processingRequest.isMetricJob);

        // Divert elements claimed by a merged takeoff item out of their natural model group into the
        // shared cross-model bucket — they are re-parented under the merged header once every model
        // has been processed, so they must not form (or contribute to) their original group's header.
        if (this.claimElementIfMerged(item, processingRequest.modelId, processingRequest.estimateId, claimContext)) {
          continue;
        }

        this.addItemToGroup(
          item,
          processingRequest.groupBy,
          processingRequest.modelId,
          processingRequest.estimateId,
          groups
        );
      }
    }

    // Add manual elements based on their parentId
    for (const manualElement of manualElements) {
      this.addManualElementToGroup(manualElement, processingRequest.modelId, groups);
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
  ): void {
    // Mutate in place — worker-local data, avoids per-item shallow copy
    const keys = Object.keys(item);
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      if (DEFAULT_CONNECT_FILE_ITEM_FIELDS_SET.has(key)) continue;

      const psetDefinition = psetDefinitionMap.get(key);
      if (!psetDefinition) continue;

      let convertedPropertyValue = item[key];
      const propertyType = psetDefinition.propertyType;
      if (
        propertyType === PropertyType.LengthMeasure ||
        propertyType === PropertyType.AreaMeasure ||
        propertyType === PropertyType.VolumeMeasure
      ) {
        convertedPropertyValue = getCovertedPropertyValue(propertyType, convertedPropertyValue as number, isMetricJob);
      }

      item[key] = {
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
  ): void {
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

    // Mutate in place — assign model ID and estimate ID directly
    if (modelId) {
      item.jobModelId = modelId;
    }
    if (estimateId) {
      item.estimateId = estimateId;
    }

    // Add to group
    groups.get(compositeKey).push(item);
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
  ): void {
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
  }

  /**
   * Diverts a 3D element claimed by a merged takeoff item into the shared cross-model bucket.
   * The element's ID is normalized to the worker's `${modelId}_${rawId}` form and its job/estimate
   * IDs are stamped so the collected child matches what the surgical (post-merge) OPFS patch produces.
   * The claim key is matched against the still-raw element ID before the prefix is applied.
   *
   * @param item The converted 3D element (ID still raw at this stage)
   * @param modelId The model currently being processed (the element's owning job model)
   * @param estimateId The estimate ID stamped onto claimed children
   * @param claimContext The cross-model claim map and buckets; absent when no merged items exist
   * @returns `true` when the element was claimed and diverted (skip normal grouping), else `false`
   */
  private claimElementIfMerged(
    item: ConnectFileItem,
    modelId: string,
    estimateId: string,
    claimContext?: MergedItemClaimContext
  ): boolean {
    if (!claimContext) {
      return false;
    }

    const mergedItemId = claimContext.claimMap.get(`${modelId}::${item.id}`);
    if (!mergedItemId) {
      return false;
    }

    if (modelId) {
      item.id = `${modelId}_${item.id}`;
      item.jobModelId = modelId;
    }
    if (estimateId) {
      item.estimateId = estimateId;
    }

    const bucket = claimContext.buckets.get(mergedItemId);
    if (bucket) {
      bucket.push(item);
    } else {
      claimContext.buckets.set(mergedItemId, [item]);
    }
    return true;
  }

  /**
   * Assembles a merged takeoff item's header row and re-parented child elements from its claimed
   * 3D elements. Shared by the worker (which rebuilds merged items on every reprocess) and the merge
   * effect (surgical OPFS patch) so both paths produce byte-identical merged headers.
   *
   * @param record The persisted merged takeoff item (owns id, description, itemType, snapshot)
   * @param claimedChildren The claimed 3D elements (worker-prefixed IDs, jobModelId stamped)
   * @param renamedChildIds Worker-prefixed child IDs carrying a manual `itemDescription` changeset —
   * these keep their name and are excluded from the merge renumbering
   * @returns The merged header record and its renumbered child elements
   */
  assembleMergedItem(
    record: IMergedTakeoffItem,
    claimedChildren: ConnectFileItem[],
    renamedChildIds: Set<string>
  ): { header: ConnectFileItem; children: ConnectFileItem[] } {
    const children = claimedChildren.map((child, index) => ({
      ...child,
      parentId: record.id,
      // Preserve a manually-renamed child's description; renumber everyone else against the snapshot.
      itemDescription: renamedChildIds.has(child.id!)
        ? child.itemDescription
        : `${record.childDescriptionSnapshot} (${index + 1})`,
    }));

    const { aggregatedProperties } = this.aggregateItemProperties(children);
    const firstChild = children[0];
    const hasMixedOrigins = children.some((child) => child.origin !== firstChild.origin);

    const header: ConnectFileItem = {
      id: record.id,
      parentId: null,
      itemDescription: record.description,
      itemType: record.itemType,
      // A merged header owns no single source file; highlighting resolves from each child's own
      // connectFileId + index, so the header's connectFileId is intentionally null.
      connectFileId: null,
      origin: hasMixedOrigins ? OriginType.varies : firstChild.origin,
      estimateId: record.estimateId,
      sourceFileId: resolveParentSourceFileId(children),
      isMergedItem: true,
      ...aggregatedProperties,
    };

    return { header, children };
  }

  /**
   * Creates header and child records from grouped items with change set application
   * @param groups Map of items grouped by composite key
   * @param modelId Model ID to assign to created items
   * @param changeSetDetails Array of change sets to apply to items
   * @param psetDefMap Map of property definitions for change set application
   * @param customPropertiesMap Map of custom property ID → definition, used to resolve property type for header-level custom property changesets
   * @param mergePropertiesMap Map of merge property ID → definition, used to resolve property type for merge property changesets, and to
   * compute each merge property's displayed value at element (child) level from its ordered sources
   * @returns Flat array containing both header records and their child items, with deleted items filtered out
   */
  private createHeadersAndChildItems(
    groups: Map<string, ConnectFileItem[]>,
    modelId: string,
    changeSetDetails: ChangeSetDetails[],
    psetDefMap: Map<string, PsetDefinition>,
    customPropertiesMap: Map<string, PsetDefinition> = new Map(),
    mergePropertiesMap: Map<string, MergePropertiesDetail> = new Map()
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
      // Process child items — mutate in place to avoid per-item shallow copy
      const childItems: ConnectFileItem[] = [];
      for (let index = 0; index < items.length; index++) {
        const item = items[index];

        // Manual elements retain their original ID and description; 3D elements get modelId prefix and auto-generated description
        if (item.origin === OriginType.manual) {
          // manual items keep their id and description
        } else {
          item.id = modelId ? `${modelId}_${item.id}` : item.id;
          item.itemDescription = `${groupKey} (${index + 1})`;
        }

        if (deletedItemIds.has(item.id)) {
          continue; // Skip processing if this child item is marked as deleted
        }

        item.parentId = parentId;

        // Apply change sets to child items (manual elements won't have changesets, so this safely does nothing for them)
        this.applyChangeSetToItem(item, changeSetMap.get(item.id), psetDefMap, undefined, mergePropertiesMap);

        // Resolve each merge property's displayed value from its ordered sources, unless the value
        // was already manually edited (preserved by applyChangeSetToItem above)
        this.applyMergePropertyValuesToItem(item, mergePropertiesMap);

        childItems.push(item);
      }

      // Guard: Skip header creation if all children were deleted/filtered out
      if (childItems.length === 0) {
        return; // No valid children, skip this group entirely
      }

      // Add child items to result (loop avoids stack overflow with 10K+ items per group)
      for (let i = 0; i < childItems.length; i++) {
        result.push(childItems[i]);
      }

      const headerRecord = this.createHeaderRecord(childItems, groupKey, modelId);
      // Add header to headerRecords for later change set application
      headerRecords.push(headerRecord);
    });

    // Apply change sets to header records
    // Custom properties are only ever changeset-saved at the header (item) level,
    // so customPropertiesMap is passed here and not for child elements.
    headerRecords.forEach((header) => {
      this.applyChangeSetToItem(
        header,
        changeSetMap.get(header.id),
        psetDefMap,
        customPropertiesMap,
        mergePropertiesMap
      );
    });
    for (let i = 0; i < headerRecords.length; i++) {
      result.push(headerRecords[i]);
    }
    return result;
  }

  /**
   * Checks whether any element has present (non-empty) values on more than one of the given
   * candidate merge source properties simultaneously — i.e. a conflict that requires the user to
   * choose a priority order before the properties can be merged. Elements are scanned
   * independently (no parentId grouping needed, unlike computeMergePropertyValues) and the scan
   * returns `true` as soon as one conflicting element is found, without scanning the rest.
   * @param elements All elements across items to scan for conflicts
   * @param sources Candidate merge source properties being checked (not yet saved as a MergePropertiesDetail)
   * @returns True if any element has present values on 2 or more of the given sources
   */
  checkMergePropertyConflicts(elements: ConnectFileItem[], sources: MergedPropertySourceDetail[]): boolean {
    if (!sources?.length || sources.length < 2 || !elements?.length) {
      return false;
    }

    for (const element of elements) {
      let presentSourceCount = 0;

      for (const source of sources) {
        if (this.getItemSourceValue(element, source) !== undefined) {
          presentSourceCount++;
          if (presentSourceCount >= 2) {
            return true;
          }
        }
      }
    }

    return false;
  }

  /**
   * Computes and sets the displayed value for each merge property on an element (child) item.
   * Manually edited values (already applied via applyChangeSetToItem) are preserved as-is.
   * Otherwise, the value is resolved from the merge property's sources in ascending `order`:
   * the first source that has a non-empty value on this item wins. If no source has a value,
   * the merge property field is left out of the item entirely (shown as empty).
   * @param item The element (child) ConnectFileItem to compute merge property values for
   * @param mergePropertiesMap Map of merge property ID → definition to compute values for
   */
  private applyMergePropertyValuesToItem(
    item: ConnectFileItem,
    mergePropertiesMap: Map<string, MergePropertiesDetail>
  ): void {
    if (!mergePropertiesMap?.size) {
      return;
    }

    for (const mergeProperty of mergePropertiesMap.values()) {
      const existing = item[mergeProperty.id] as PropertyDetail | undefined;

      // Preserve manually edited values — already applied via applyChangeSetToItem above
      if (existing?.isManuallyEdited) {
        continue;
      }

      const resolvedValue = this.resolveMergePropertySourceValue(item, mergeProperty);

      // No source has a value — leave the merge property out of the item entirely
      if (resolvedValue === undefined) {
        delete item[mergeProperty.id];
        continue;
      }

      const propertyType = PropertyType[mergeProperty.dataType as keyof typeof PropertyType];

      item[mergeProperty.id] = {
        ...existing,
        value: resolvedValue,
        propertyType,
        isManuallyEdited: false,
      } as PropertyDetail;
    }
  }

  /**
   * Computes merge property values for a set of elements (children) from their ordered sources,
   * then aggregates the resulting values to the item (header) level using the same aggregation
   * logic as recomputeItemPropertiesFromElements.
   * @param elements Array of element (child) ConnectFileItems to compute merge property values for
   * @param mergePropertiesMap Map of merge property ID → definition to compute values for
   * @returns Object containing the updated elements and the aggregated item-level property values
   */
  private computeMergePropertiesForElements(
    elements: ConnectFileItem[],
    mergePropertiesMap: Map<string, MergePropertiesDetail>
  ): { elements: ConnectFileItem[]; itemPropertyValues: RecomputedPropertyValues } {
    if (!mergePropertiesMap?.size || !elements?.length) {
      return { elements: elements ?? [], itemPropertyValues: { propertyValues: {} } };
    }

    const updatedElements = elements.map((element) => {
      const updatedElement: ConnectFileItem = { ...element };
      this.applyMergePropertyValuesToItem(updatedElement, mergePropertiesMap);
      return updatedElement;
    });

    const itemPropertyValues = this.recomputeItemPropertiesFromElements(updatedElements);

    return { elements: updatedElements, itemPropertyValues };
  }

  /**
   * Computes merge property values across multiple items' elements in a single pass, grouping
   * elements by their `parentId` (item id) so each item's aggregation stays isolated. This lets a
   * caller send every item's elements to the worker in one batched request instead of one request
   * per item — the worker only processes one message at a time, so batching avoids unnecessary
   * message-passing overhead.
   * @param elements All elements across the items to process, each carrying its parentId
   * @param mergeProperties Merge property definitions to compute values for
   * @returns Object containing the updated elements and a map of parentId (item id) to aggregated item-level property values
   */
  computeMergePropertyValues(
    elements: ConnectFileItem[],
    mergeProperties: MergePropertiesDetail[]
  ): { elements: ConnectFileItem[]; itemPropertyValuesByParentId: Record<string, RecomputedPropertyValues> } {
    if (!mergeProperties?.length || !elements?.length) {
      return { elements: elements ?? [], itemPropertyValuesByParentId: {} };
    }

    // Build a map for O(1) lookup by ID, consistent with how custom properties are handled
    const mergePropertiesMap = new Map(mergeProperties.map((mp) => [mp.id, mp]));

    // Group elements by their parentId (item id) so each item's values are aggregated in isolation
    const elementsByParentId = groupItemsByParentId(elements);

    const updatedElements: ConnectFileItem[] = [];
    const itemPropertyValuesByParentId: Record<string, RecomputedPropertyValues> = {};

    elementsByParentId.forEach((groupElements, parentId) => {
      const { elements: groupUpdatedElements, itemPropertyValues } = this.computeMergePropertiesForElements(
        groupElements,
        mergePropertiesMap
      );
      updatedElements.push(...groupUpdatedElements);
      itemPropertyValuesByParentId[parentId] = itemPropertyValues;
    });

    return { elements: updatedElements, itemPropertyValuesByParentId };
  }

  /**
   * Applies an item's aggregated merge property value, creating a new PropertyDetail (or removing
   * the field entirely if no source had a value). Used when persisting computeMergePropertyValues'
   * itemPropertyValuesByParentId results back onto the parent items.
   * @param item The parent item to update (mutated in place)
   * @param mergeProperty The merge property definition being applied
   * @param itemPropertyValues The aggregated values returned from recomputeItemPropertiesFromElements
   */
  applyRecomputedMergePropertyToItem(
    item: ConnectFileItem,
    mergeProperty: MergePropertiesDetail,
    itemPropertyValues: RecomputedPropertyValues
  ): void {
    const aggregatedValue = itemPropertyValues.propertyValues[mergeProperty.id];

    if (aggregatedValue === undefined) {
      delete item[mergeProperty.id];
      return;
    }

    item[mergeProperty.id] = {
      value: aggregatedValue,
      propertyType: PropertyType[mergeProperty.dataType as keyof typeof PropertyType],
      isManuallyEdited: false,
    } as PropertyDetail;
  }

  /**
   * Resolves a merge property's value by checking its sources in ascending `order`.
   * Returns the first source's value that is present (not undefined, null, or empty string).
   * @param item The element (child) ConnectFileItem to read source values from
   * @param mergeProperty The merge property whose sources should be checked
   * @returns The resolved value, or undefined if no source has a value
   */
  private resolveMergePropertySourceValue(
    item: ConnectFileItem,
    mergeProperty: MergePropertiesDetail
  ): string | number | undefined {
    const orderedSources = [...(mergeProperty.sources ?? [])].sort((a, b) => a.order - b.order);

    for (const source of orderedSources) {
      const value = this.getItemSourceValue(item, source);
      if (value !== undefined) {
        return value;
      }
    }

    return undefined;
  }

  /**
   * Reads a merge property source's value off an element, unwrapping the PropertyDetail's `value`
   * when present. Returns undefined when the source has no present (non-empty) value on this item.
   * @param item The element (child) ConnectFileItem to read the source value from
   * @param source The merge property source detail to resolve a value for
   * @returns The source's present value, or undefined if the source is empty/missing on this item
   */
  private getItemSourceValue(item: ConnectFileItem, source: MergedPropertySourceDetail): string | number | undefined {
    const sourceKey = this.buildMergeSourceItemKey(source);
    const sourceValue = item[sourceKey];
    const value =
      sourceValue && typeof sourceValue === 'object' && 'value' in sourceValue ? sourceValue.value : sourceValue;

    return value !== undefined && value !== null && value !== '' ? value : undefined;
  }

  /**
   * Builds the ConnectFileItem field key for a merge property source, matching the key format
   * used for 3D properties (`propName,pSetName_modelId`), custom properties (raw id), and default
   * grid columns like `count` (raw id stored in propName).
   * @param source The merge property source detail to build a lookup key for
   * @returns The ConnectFileItem field key corresponding to this source
   */
  private buildMergeSourceItemKey(source: MergedPropertySourceDetail): string {
    switch (source.sourceType) {
      case MergePropertiesSourceType.Model3D:
        return `${source.propName},${source.propertySetName ?? ''}${source.modelId ? `_${source.modelId}` : ''}`;
      case MergePropertiesSourceType.CustomProperty:
        return source.id!;
      default:
        return source.propName;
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
   * @param mergePropertiesMap Map of merge property ID → definition to resolve property type when the changeset fieldName
   * is a merge property. Applicable at both header and element (child) level.
   * @description Handles both primitive fields and property detail objects differently
   */
  private applyChangeSetToItem(
    item: ConnectFileItem,
    changeSet: ChangeSetDetails | undefined,
    psetDefMap: Map<string, PsetDefinition>,
    customPropertiesMap?: Map<string, PsetDefinition>,
    mergePropertiesMap?: Map<string, MergePropertiesDetail>
  ): void {
    if (!changeSet?.changesets?.length) {
      return;
    }

    for (const change of changeSet.changesets) {
      if (!change) continue;

      const fieldName = change.fieldName;

      // Custom properties (header-level only) take precedence over model pset definitions
      const customPropDef = customPropertiesMap?.get(fieldName);
      const mergePropDef = mergePropertiesMap?.get(fieldName);
      const propertyType = customPropDef
        ? customPropDef.propertyType
        : mergePropDef
          ? PropertyType[mergePropDef.dataType as keyof typeof PropertyType]
          : psetDefMap.get(fieldName)?.propertyType;

      // Determine if this field is quantitative based on property type
      const isQuantitative = isQuantitativeProperty(propertyType, fieldName);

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
    const defaultFieldsIncludeSet = new Set(defaultFieldsToInclude);

    // Single-pass: iterate items once, bucket each property value by key
    for (const item of items) {
      for (const key in item) {
        // Skip default fields unless explicitly included
        if (DEFAULT_CONNECT_FILE_ITEM_FIELDS_SET.has(key) && !defaultFieldsIncludeSet.has(key)) continue;

        const value = item[key];
        if (value === undefined) continue;

        if (!propertyValuesMap[key]) {
          propertyValuesMap[key] = [];
        }

        // Check if it's a PropertyDetail object
        if (value && typeof value === 'object' && 'value' in value && (key === 'count' || 'propertyType' in value)) {
          const clonedProperty = { ...value };
          clonedProperty.isManuallyEdited = false;
          clonedProperty.hasAnnotation = false;
          clonedProperty.annotationId = null;
          clonedProperty.quantityTakeoffId = null;
          clonedProperty.drawingId = null;
          propertyValuesMap[key].push(clonedProperty);
        } else {
          propertyValuesMap[key].push({
            value: value,
            propertyType: null,
          });
        }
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
      if (isQuantitativeProperty(values[0].propertyType, key)) {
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
   * Aggregates a descriptive property by checking for value consistency AND field presence
   * @param values Array of property values to aggregate
   * @param totalRowCount Total number of rows in the group being aggregated
   * @returns Aggregated PropertyDetail with consistent value, empty value, or "Varies"
   * @private
   * @remarks This method now correctly handles the case where some rows are missing the field entirely.
   * Example: If 2 rows have "Level 1" and 1 row is missing the field, result is "Varies" (not "Level 1")
   */
  private aggregateDescriptiveProperty(values: PropertyDetail[], totalRowCount: number): PropertyDetail {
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

    const result: ConnectFileItem[] = [];
    for (const item of items) {
      const ifcClassName = this.resolveIfcClassName(item);

      // Exclude non-geometric elements (grids, annotations, etc.) that lack physical dimensions
      if (ifcClassName && EXCLUDED_NON_GEOMETRIC_IFC_CLASSES.has(ifcClassName)) {
        continue;
      }

      const matchedTypes = this.getMatchingItemTypes(ifcClassName, ifcClassToItemTypesMap, selectedItemTypes);

      if (matchedTypes.length > 0) {
        // Mutate in place — worker-local data, no shared references
        item.itemType = matchedTypes[0];
        result.push(item);
      }
    }
    return result;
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
