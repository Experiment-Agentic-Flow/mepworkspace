import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import {
  AssemblyItemUi,
  ContentListItem,
  ItemRequest,
  MeasureType,
  OperationType,
  TopazItem,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

export class AssembliesHelper {
  // static convertToTopazData(item: DiscoveryItemResponse): TopazItem {    
  //   const priceLaborDetail = discoveryItemMapper.determinePriceLaborDetail(item);

  //   let labor = priceLaborDetail?.laborValues[LaborUnits.TrimbleLabor] || 0;

  //   const topazData: TopazItem = {
  //     id: item.componentId,
  //     itemDescription: item.product.name,
  //     size: discoveryItemMapper.componentSize(item),
  //     measureType: item.attributes.measureType as MeasureType,
  //     price: priceLaborDetail.unitPrice ?? 0,
  //     labor: labor,
  //     priceUnit: priceLaborDetail.priceQuantity ?? 1,
  //     laborUnit: priceLaborDetail.laborQuantity ?? 1,
  //   };

  //   return topazData;
  // }

  static convertToTopazData(item: DiscoveryItem): TopazItem {        
    let labor = item.laborValues[LaborUnits.TrimbleLabor] || 0;

    const topazData: TopazItem = {
      id: item.id,
      itemDescription: item.itemDescription,
      size: item.size,
      measureType: item.measureType as MeasureType,
      price: item.unitPrice ?? 0,
      labor: labor,
      priceUnit: item.priceQuantity ?? 1,
      laborUnit: item.laborQuantity ?? 1,
    };

    return topazData;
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

  static convertTopazItemToAssemblyItemUi(topazItem: TopazItem, item: AssemblyItemUi): AssemblyItemUi {
    return {
      ...item,
      itemDescription: topazItem.itemDescription,
      measureType: topazItem.measureType,
      size: topazItem.size,
      price: topazItem.price,
      labor: topazItem.labor,
      priceUnit: topazItem.priceUnit,
      laborUnit: topazItem.laborUnit,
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
        },
      };
      return itemRequest;
    });
  }
}
