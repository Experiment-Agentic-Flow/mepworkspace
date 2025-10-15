import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import {
  AssemblyItemUi,
  ContentListItem,
  ItemRequest,
  MeasureType,
  OperationType,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';

export class AssembliesHelper {
  static updateTopazAssemblyItems(
    updatedTopazItems: DiscoveryItem[][],
    currentTopazAssemblyItems: AssemblyItemUi[]
  ): AssemblyItemUi[] {
    const discoveryItemsResponsesFlattened = AssembliesHelper.flattenArray(updatedTopazItems);
    const assemblyItems = currentTopazAssemblyItems.map((item) => {
      const matchedTopazItem = discoveryItemsResponsesFlattened.find((topazItem) => topazItem.id === item.sourceId);
      return {
        ...item,
        itemDescription: matchedTopazItem.itemDescription,
        measureType: matchedTopazItem.measureType as MeasureType,
        size: matchedTopazItem.size,
        price: matchedTopazItem.unitPrice ?? 0,
        labor: matchedTopazItem.laborHours ?? 0,
        priceUnit: matchedTopazItem.priceQuantity ?? 1,
        laborUnit: matchedTopazItem.laborQuantity ?? 1,
        catalogNumber: matchedTopazItem.catalogNumber,
        manufacturerName: matchedTopazItem.manufacturerName,
        installationType: matchedTopazItem.installationType,
        color: matchedTopazItem.color,
        material: matchedTopazItem.material,
        finish: matchedTopazItem.finish,
      };
    });
    return assemblyItems;
  }

  static updateContentListAssemblyItems(
    updatedContentListItems: ContentListItem[],
    currentContentListAssemblyItems: AssemblyItemUi[]
  ): AssemblyItemUi[] {
    const modifiedItems = currentContentListAssemblyItems.map((item) => {
      const matchingContentItem = updatedContentListItems.find((contentItem) => contentItem.id === item.sourceId);
      return {
        ...item,
        id: item.id,
        itemDescription: matchingContentItem.description,
        measureType:
          matchingContentItem.itemProps.measureType.toLowerCase() === MeasureType.Count.toLowerCase()
            ? MeasureType.Count
            : MeasureType.Length,
        size: matchingContentItem.itemProps.size,
        price: matchingContentItem.itemProps.unitPrice,
        labor: matchingContentItem.itemProps.laborHours,
        priceUnit: matchingContentItem.itemProps.priceQuantity,
        laborUnit: matchingContentItem.itemProps.laborQuantity,
        catalogNumber: matchingContentItem.itemProps.catalogNumber,
        manufacturerName: matchingContentItem.itemProps.manufacturer,
        installationType: null,
        color: null,
        material: matchingContentItem.itemProps.material,
        finish: null,
      };
    });
    return modifiedItems;
  }

  static computeItemRequests(
    updatedAssemblyItems: AssemblyItemUi[],
    trackingAssemblyItems: AssemblyItemUi[]
  ): ItemRequest[] {
    let createdItems: AssemblyItemUi[] = []; // Newly created items
    let updatedItems: AssemblyItemUi[] = []; // Updated items
    let unModifiedItems: AssemblyItemUi[] = []; // Unmodified items
    let deletedItemIds: string[] = []; // Deleted items

    deletedItemIds = trackingAssemblyItems
      .filter((trackingItem) => !updatedAssemblyItems.some((item) => item.id === trackingItem.id))
      .map((trackingItem) => trackingItem.id);

    const trackingItemIds = trackingAssemblyItems.map((item) => item.id);

    for (const updatedItem of updatedAssemblyItems) {
      if (trackingItemIds.includes(updatedItem.id)) {
        const originalItem = trackingAssemblyItems.find((item) => item.id === updatedItem.id);
        if (originalItem && JSON.stringify(updatedItem) !== JSON.stringify(originalItem)) {
          updatedItems.push(updatedItem);
        } else {
          unModifiedItems.push(updatedItem);
        }
      } else {
        createdItems.push(updatedItem);
      }
    }

    const itemCreateRequests = AssembliesHelper.convertToItemRequests(OperationType.Create, createdItems);
    const itemUpdateRequests = AssembliesHelper.convertToItemRequests(OperationType.Update, updatedItems);
    const itemUnmodifiedRequests = AssembliesHelper.convertToItemRequests(OperationType.Unmodified, unModifiedItems);
    const itemDeleteRequests = deletedItemIds.map((id) => ({
      operation: OperationType.Delete,
      itemId: id,
      item: null,
    }));

    return [...itemCreateRequests, ...itemUpdateRequests, ...itemUnmodifiedRequests, ...itemDeleteRequests];
  }

  //Convert the processed assembly items list to ItemRequest
  private static convertToItemRequests(operation: OperationType, assemblyItems: AssemblyItemUi[]): ItemRequest[] {
    return assemblyItems.map((item) => {
      const itemRequest: ItemRequest = {
        operation: operation,
        itemId: operation === OperationType.Create ? null : item.id,
        item: {
          sourceId: item.sourceId,
          source: item.source,
          calculationBase: item.calculationBase,
          quantity: item.quantity,
          frequency: item.frequency,
          sanitizedProps: item.sanitizedProps,
          isQuotedItem: item.isQuotedItem ?? false,
        },
      };
      return itemRequest;
    });
  }

  private static flattenArray<T>(array: T[][]): T[] {
    const flattened: T[] = [];
    for (const subArray of array) {
      for (const item of subArray) {
        flattened.push(item);
      }
    }
    return flattened;
  }
}
