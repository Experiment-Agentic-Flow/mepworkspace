import { Catalog, } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff, TakeoffLabor, TakeoffPricing } from '@hcworkspace/hcui/takeoff/core/model';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { mapToEstimateLineItem } from './estimate-line-item.mapper';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('Estimate Line Item Mapper', () => {
 
  it('should return an item if the selcted type is count based', () => {
    const activeTakeoff = <ActiveTakeoff>{
      id: '123456',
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
      id: 'draw_123',
      name: 'Test Drawing',
    };

    const partialLineItem = { catalog: Catalog.Custom };

    const installationType = 'installation-type';

    expect(mapToEstimateLineItem(activeTakeoff, installationType, drawing, 'EST_1234', partialLineItem)).toEqual(
      jasmine.objectContaining({
        id: '123456',
        catalog: Catalog.Custom,
        catalogNumber: 'catalog-number-1',
        componentProperties: {
          installationType: 'installation-type',
        },
        itemId: 'item-id',
        itemDescription: 'description',
        itemType: 'item-type',
        installationType: 'installation-type',
        labor: 3,
        laborQuantity: 5.4,
        manufacturer: 'manufacturer',
        measureType: 'count',
        priceQuantity: 2.5,
        unitPrice: 3.89,
        discountMultiplier: 1,
        drawingId: 'draw_123',
        estimateId: 'EST_1234',
      })
    );
  });

  it('should return an item if the selcted type is length based', () => {
    const activeTakeoff = <ActiveTakeoff>{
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
        laborValues: {
          [LaborUnits.NECANormal]: 5.0,
          [LaborUnits.NECADifficult]: 6.0,
          [LaborUnits.NECAVeryDifficult]: 7.0,
        },
      },
      measureType: 'length',
    };

    const drawing = <any>{
      id: 'draw_123',
      name: 'Test Drawing',
    };

    const partialLineItem = { catalog: Catalog.Custom };

    const installationType = 'installation-type';

    expect(mapToEstimateLineItem(activeTakeoff, installationType, drawing, 'EST_1234', partialLineItem)).toEqual(
      jasmine.objectContaining({
        catalog: Catalog.Custom,
        catalogNumber: 'catalog-number-1',
        componentProperties: {
          installationType: 'installation-type',
        },
        itemId: 'item-id',
        itemDescription: 'description',
        itemType: 'item-type',
        installationType: 'installation-type',
        labor: 3,
        laborQuantity: 5.4,
        manufacturer: 'manufacturer',
        measureType: 'length',
        priceQuantity: 2.5,
        unitPrice: 3.89,
        discountMultiplier: 1,
        drawingId: 'draw_123',
        estimateId: 'EST_1234',
        laborValues: {
          [LaborUnits.NECANormal]: 5.0,
          [LaborUnits.NECADifficult]: 6.0,
          [LaborUnits.NECAVeryDifficult]: 7.0,
        },
      })
    );
  });

  it('should map child lines', () => {
    const activeTakeoff = <ActiveTakeoff>{
      id: '123456',
      pricing: <TakeoffPricing>{},
      labor: <TakeoffLabor>{},
    };

    const drawing = <any>{
      id: 'draw_123',
      name: 'Test Drawing',
    };

    const partialLineItem = <any>{
      children: [
        {
          assemblyItemFrequency: 1,
          assemblyItemQuantity: 1.1,
          catalog: 'Assemblies',
          catalogNumber: 'AC-STL-14/2-SOL-90D',
          isAssembly: false,
          itemDescription: 'Child1',
          itemId: '1234',
          itemType: 'Cable',
          labor: 16.2,
          laborQuantity: 1000,
          laborTotal: 0.178,
          manufacturer: 'Trimble Generic',
          material: 'copper',
          measureType: 'length',
          netPrice: 995.32,
          origin: Origin.Manual,
          priceQuantity: 1000,
          priceTotal: 10.94,
          quantity: 11,
          unitPrice: 995.32,
        },
      ],
    };

    expect(mapToEstimateLineItem(activeTakeoff, 'installation-type', drawing, 'EST_1234', partialLineItem)).toEqual(
      jasmine.objectContaining({
        id: '123456',
        children: [
          jasmine.objectContaining({
            assemblyItemFrequency: 1,
            assemblyItemQuantity: 1.1,
            catalog: 'Assemblies',
            catalogNumber: 'AC-STL-14/2-SOL-90D',
            discountMultiplier: 1,
            drawingId: 'draw_123',
            estimateId: 'EST_1234',
            isAssembly: false,
            itemDescription: 'Child1',
            itemId: '1234',
            itemType: 'Cable',
            labor: 16.2,
            laborQuantity: 1000,
            laborTotal: 0.178,
            manufacturer: 'Trimble Generic',
            material: 'copper',
            measureType: 'length',
            netPrice: 995.32,
            origin: Origin.Manual,
            priceQuantity: 1000,
            priceTotal: 10.94,
            quantity: 11,
            unitPrice: 995.32,
          }),
        ],
      })
    );
  });

  it('should set the child id to the id if it has been set', () => {
    const activeTakeoff = <ActiveTakeoff>{
      id: '123456',
      pricing: <TakeoffPricing>{},
      labor: <TakeoffLabor>{},
    };

    const drawing = <any>{
      id: 'draw_123',
      name: 'Test Drawing',
    };

    const partialLineItem = <any>{
      children: [
        {
          id: 'Child_1234',
          assemblyItemFrequency: 1,
          assemblyItemQuantity: 1.1,
          catalog: 'Assemblies',
          catalogNumber: 'AC-STL-14/2-SOL-90D',
          isAssembly: false,
          itemDescription: 'Child1',
          itemId: '1234',
          itemType: 'Cable',
          labor: 16.2,
          laborQuantity: 1000,
          laborTotal: 0.178,
          manufacturer: 'Trimble Generic',
          material: 'copper',
          measureType: 'length',
          netPrice: 995.32,
          origin: Origin.Manual,
          priceQuantity: 1000,
          priceTotal: 10.94,
          quantity: 11,
          unitPrice: 995.32,
        },
      ],
    };

    expect(mapToEstimateLineItem(activeTakeoff, 'installation-type', drawing, 'EST_1234', partialLineItem)).toEqual(
      jasmine.objectContaining({
        id: '123456',
        children: [
          jasmine.objectContaining({
            id: 'Child_1234',
            assemblyItemFrequency: 1,
            assemblyItemQuantity: 1.1,
            catalog: 'Assemblies',
            catalogNumber: 'AC-STL-14/2-SOL-90D',
            discountMultiplier: 1,
            drawingId: 'draw_123',
            estimateId: 'EST_1234',
            isAssembly: false,
            itemDescription: 'Child1',
            itemId: '1234',
            itemType: 'Cable',
            labor: 16.2,
            laborQuantity: 1000,
            laborTotal: 0.178,
            manufacturer: 'Trimble Generic',
            material: 'copper',
            measureType: 'length',
            netPrice: 995.32,
            origin: Origin.Manual,
            priceQuantity: 1000,
            priceTotal: 10.94,
            quantity: 11,
            unitPrice: 995.32,
          }),
        ],
      })
    );
  });

  it('should set the id to estimateLineItem id if takeoff id is null', () => {
    const activeTakeoff = <ActiveTakeoff>{      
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
      id: 'draw_123',
      name: 'Test Drawing',
    };

    const partialLineItem = { catalog: Catalog.Custom, id: 'Line_1234' };

    const installationType = 'installation-type';

    expect(mapToEstimateLineItem(activeTakeoff, installationType, drawing, 'EST_1234', partialLineItem)).toEqual(
      jasmine.objectContaining({
        id: 'Line_1234',
        catalog: Catalog.Custom,
        catalogNumber: 'catalog-number-1',
        componentProperties: {
          installationType: 'installation-type',
        },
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
        drawingId: 'draw_123',
        estimateId: 'EST_1234',
      })
    );
  });

  it('should set the drawingId to estimateId if drawing is null', () => {
    const activeTakeoff = <ActiveTakeoff>{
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

    const drawing = null;

    const partialLineItem = { catalog: Catalog.Custom, id: 'Line_1234' };

    const installationType = 'installation-type';

    expect(mapToEstimateLineItem(activeTakeoff, installationType, drawing, 'EST_1234', partialLineItem)).toEqual(
      jasmine.objectContaining({
        id: 'Line_1234',
        catalog: Catalog.Custom,
        catalogNumber: 'catalog-number-1',
        componentProperties: {
          installationType: 'installation-type',
        },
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
        drawingId: 'EST_1234',
        estimateId: 'EST_1234',
      })
    );
  });
});
