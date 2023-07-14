import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { ActiveTakeoff, TakeoffLabor, TakeoffPricing } from '@hcworkspace/hcui/takeoff/shared/model';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { estimateLineItemMapper } from './estimate-line-item.mapper';
import { MeasureType } from '@hcworkspace/shared/estimating/custom-assemblies/model';

describe('Estimate Line Item Mapper', () => {
  it('should return an item if the selcted type is count based', () => {
    const activeTakeoff = <ActiveTakeoff>{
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

    const drawing = <any>{
      id: "draw_123",
      name: "Test Drawing",
    }

    const partialLineItem = { } 

    expect(estimateLineItemMapper.mapToEstimateLineItem(activeTakeoff, drawing, "EST_1234", partialLineItem)).toEqual(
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
        drawingId: "draw_123",
        drawingName: "Test Drawing",
        estimateId: "EST_1234"
      })
    );
  });

  it('should return an item if the selcted type is length based', () => {
    const activeTakeoff = <ActiveTakeoff>{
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

    const drawing = <any>{
      id: "draw_123",
      name: "Test Drawing",
    }

    const partialLineItem = {} 


    expect(estimateLineItemMapper.mapToEstimateLineItem(activeTakeoff, drawing, "EST_1234", partialLineItem)).toEqual(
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
        drawingId: "draw_123",
        drawingName: "Test Drawing",
        estimateId: "EST_1234"
      })
    );
  });

  it('should return an assembly item if the estimate line item has children and is asembly is true', () => {
    const activeTakeoff = <ActiveTakeoff>{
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
      count: 2,
      length: 10
    };

    const drawing = <any>{
      id: "draw_123",
      name: "Test Drawing",
    }

    const partialLineItem = <any>{
      isAssembly: true,
      children: [
        {
          itemId: "1234",
          itemDescription: "Child1",
          catalog:  "Assemblies",  
          itemType: "Cable",
          laborHours: 16.2,
          manufacturerName: "Trimble Generic",
          catalogNumber: "AC-STL-14/2-SOL-90D",
          materialName: "copper",
          measureType: "length",     
          origin: Origin.Manual,
          priceQuantity: 1000,
          laborQuantity: 1000,
          totalQuantity: 11,
          unitPrice: 995.32,          
          assemblyItemFrequency: 1,
          quantity: 1.1,
        }
      ]
    } 

    expect(estimateLineItemMapper.mapToEstimateLineItem(activeTakeoff, drawing, "EST_1234", partialLineItem)).toEqual(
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
        assemblyCount: 2,
        assemblyLength: 10,
        drawingId: "draw_123",
        drawingName: "Test Drawing",
        estimateId: "EST_1234",
        children: [
          jasmine.objectContaining({
            itemId: "1234",
            itemDescription: "Child1",
            catalog:  "Assemblies",  
            discountMultiplier: 1,
            itemType: "Cable",
            labor: 16.2,
            manufacturer: "Trimble Generic",
            catalogNumber: "AC-STL-14/2-SOL-90D",
            material: "copper",
            measureType: "length",     
            origin: Origin.Manual,
            priceQuantity: 1000,
            laborQuantity: 1000,
            quantity: 11,
            unitPrice: 995.32,          
            isAssembly: false,
            assemblyItemFrequency: 1,
            assemblyItemQuantity: 1.1,
            laborTotal: 0,
            netPrice: 0,
            priceTotal: 0,
            laborHours: 16.2,
            materialName: 'copper',
            totalQuantity: 11,
            manufacturerName: "Trimble Generic",
            drawingId: "draw_123",
            drawingName: "Test Drawing",
            estimateId: "EST_1234"
          })
        ]
      })
    );
  });

  it('should set the assembly count or length to undefined if the count or length is null', () => {
    const activeTakeoff = <ActiveTakeoff>{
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
      count: null,
      length: null
    };

    const drawing = <any>{
      id: "draw_123",
      name: "Test Drawing",
    }

    const partialLineItem = <any>{
      isAssembly: true,
      children: [
        {
          itemId: "1234",
          itemDescription: "Child1",
          catalog:  "Assemblies",  
          itemType: "Cable",
          laborHours: 16.2,
          manufacturerName: "Trimble Generic",
          catalogNumber: "AC-STL-14/2-SOL-90D",
          materialName: "copper",
          measureType: "length",     
          origin: Origin.Manual,
          priceQuantity: 1000,
          laborQuantity: 1000,
          totalQuantity: 11,
          unitPrice: 995.32,          
          assemblyItemFrequency: 1,
          quantity: 1.1,
        }
      ]
    } 

    expect(estimateLineItemMapper.mapToEstimateLineItem(activeTakeoff, drawing, "EST_1234", partialLineItem)).toEqual(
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
        assemblyCount: undefined,
        assemblyLength: undefined,
        drawingId: "draw_123",
        drawingName: "Test Drawing",
        estimateId: "EST_1234",
        children: [
          jasmine.objectContaining({
            itemId: "1234",
            itemDescription: "Child1",
            catalog:  "Assemblies",  
            discountMultiplier: 1,
            itemType: "Cable",
            labor: 16.2,
            manufacturer: "Trimble Generic",
            catalogNumber: "AC-STL-14/2-SOL-90D",
            material: "copper",
            measureType: "length",     
            origin: Origin.Manual,
            priceQuantity: 1000,
            laborQuantity: 1000,
            quantity: 11,
            unitPrice: 995.32,          
            isAssembly: false,
            assemblyItemFrequency: 1,
            assemblyItemQuantity: 1.1,
            laborTotal: 0,
            netPrice: 0,
            priceTotal: 0,
            laborHours: 16.2,
            materialName: 'copper',
            totalQuantity: 11,
            manufacturerName: "Trimble Generic",
            drawingId: "draw_123",
            drawingName: "Test Drawing",
            estimateId: "EST_1234"
          })
        ]
      })
    );
  });
});
