import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import {
  AssemblyItemUi,
  ContentListItem,
  ItemRequest,
  MeasureType,
  OperationType,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';

export class AssembliesHelper {
  static convertTopazResponseToAssemblyItemUi(discoveryItemsResponses: DiscoveryItem[][], topazItems: AssemblyItemUi[]): AssemblyItemUi[] {
    const discoveryItemsResponsesFlattened = AssembliesHelper.flattenArray(discoveryItemsResponses);
    const assemblyItems = topazItems.map((item) => {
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
      };
    });
    return assemblyItems;
  }

  static convertContentListItemToAssemblyItemUi(
    contentListItem: ContentListItem,
    item: AssemblyItemUi
  ): AssemblyItemUi {
    return {
      ...item,
      id: item.id,
      itemDescription: contentListItem.description,
      measureType:
        contentListItem.itemProps.measureType.toLowerCase() === MeasureType.Count.toLowerCase()
          ? MeasureType.Count
          : MeasureType.Length,
      size: contentListItem.itemProps.size,
      price: contentListItem.itemProps.unitPrice,
      labor: contentListItem.itemProps.laborHours,
      priceUnit: contentListItem.itemProps.priceQuantity,
      laborUnit: contentListItem.itemProps.laborQuantity,
    };
  }

  static computeItemRequests(
    updatedAssemblyItems: AssemblyItemUi[],
    trackingAssemblyItems: AssemblyItemUi[]
  ): ItemRequest[] {
    let createdItems: AssemblyItemUi[] = []; // Newly created items
    let updatedItems: AssemblyItemUi[] = []; // Updated items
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
          continue;
        }
      } else {
        createdItems.push(updatedItem);
        continue;
      }
    }

    const itemCreateRequests = AssembliesHelper.convertToItemRequests(OperationType.Create, createdItems);
    const itemUpdateRequests = AssembliesHelper.convertToItemRequests(OperationType.Update, updatedItems);
    const itemDeleteRequests = deletedItemIds.map((id) => ({
      operation: OperationType.Delete,
      itemId: id,
      item: null,
    }));

    return [...itemCreateRequests, ...itemUpdateRequests, ...itemDeleteRequests];
  }

  //Convert the processed assembly items list to ItemRequest
  private static convertToItemRequests(operation: string, assemblyItems: AssemblyItemUi[]): ItemRequest[] {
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
