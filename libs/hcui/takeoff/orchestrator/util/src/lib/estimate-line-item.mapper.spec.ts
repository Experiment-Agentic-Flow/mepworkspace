import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { ActiveTakeoff, TakeoffLabor, TakeoffPricing } from '@hcworkspace/hcui/takeoff/shared/model';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { estimateLineItemMapper } from './estimate-line-item.mapper';
import { MeasureType } from '@hcworkspace/shared/estimating/custom-assemblies/model';

describe('Estimate Line Item Mapper', () => {
  it('should return an item if the selcted type is count based', () => {
    const lineItem = <ActiveTakeoff>{
      id: "123456",
      catalog: 'catalog',
      catalogNumber: 'catalog-number-1',
      description: 'description',
      itemId: 'item-id',
      itemType: 'item-type',
      manufacturer: 'manufacturer',
      pricing: <TakeoffPricing>{
        price: 3.89,
        priceQuantity: 2.5,
        priceTotal: 7.54,
      },
      labor: <TakeoffLabor>{
        labor: 3,
        laborQuantity: 5.4,
        laborTotal: 22.5,
      },
      measureType: 'count',
    };

    expect(estimateLineItemMapper.mapToEstimateLineItem(lineItem)).toEqual(
      jasmine.objectContaining({
        id: "123456",
        catalog: 'catalog',
        catalogNumber: 'catalog-number-1',
        itemId: 'item-id',
        itemDescription: 'description',
        itemType: 'item-type',
        labor: 3,
        laborQuantity: 5.4,
        manufacturer: 'manufacturer',
        measureType: 'count',
        priceQuantity: 2.5,
        unitPrice: 3.89,
        discountMultiplier: 1,
      })
    );
  });

  it('should return an item if the selcted type is length based', () => {
    const lineItem = <ActiveTakeoff>{
      catalog: 'catalog',
      catalogNumber: 'catalog-number-1',
      description: 'description',
      itemId: 'item-id',
      itemType: 'item-type',
      manufacturer: 'manufacturer',
      pricing: <TakeoffPricing>{
        price: 3.89,
        priceQuantity: 2.5,
        priceTotal: 7.54,
      },
      labor: <TakeoffLabor>{
        labor: 3,
        laborQuantity: 5.4,
        laborTotal: 22.5,
      },
      measureType: 'length',
    };

    expect(estimateLineItemMapper.mapToEstimateLineItem(lineItem)).toEqual(
      jasmine.objectContaining({
        catalog: 'catalog',
        catalogNumber: 'catalog-number-1',
        itemId: 'item-id',
        itemDescription: 'description',
        itemType: 'item-type',
        labor: 3,
        laborQuantity: 5.4,
        manufacturer: 'manufacturer',
        measureType: 'length',
        priceQuantity: 2.5,
        unitPrice: 3.89,
        discountMultiplier: 1,
      })
    );
  });
});
