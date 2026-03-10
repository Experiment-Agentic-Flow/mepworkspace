import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff, TakeoffLabor, TakeoffPricing } from '@hcworkspace/hcui/takeoff/core/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateLineItem, LaborOrigin, Origin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { mapToEstimateLineItem } from './estimate-line-item.mapper';

describe('Estimate Line Item Mapper', () => {
  it('should return an item if the selected type is count based', () => {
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

    const partialLineItem = { catalog: Catalog.Custom, componentProperties: { installationType: 'installation-type' } };

    expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
      expect.objectContaining({
        id: '123456',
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

  it('should return an item if the selected type is length based', () => {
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

    const partialLineItem = { catalog: Catalog.Custom, componentProperties: { installationType: 'installation-type' } };

    expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
      expect.objectContaining({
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

  describe('mapChildEstimateLineItems', () => {
    it('should prioritize the parent estimateLineItem.drawingId for children when provided', () => {
      const activeTakeoff = <ActiveTakeoff>{
        id: '123456',
        pricing: <TakeoffPricing>{},
        labor: <TakeoffLabor>{},
      };

      const drawing = <any>{
        id: 'draw_123',
        name: 'Test Drawing',
      };

      const customDrawingId = 'custom_parent_drawing_id';
      const partialLineItem = <any>{
        drawingId: customDrawingId,
        children: [
          {
            id: 'Child_1234',
          },
        ],
      };

      expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          id: '123456',
          drawingId: customDrawingId,
          children: [
            expect.objectContaining({
              id: 'Child_1234',
              drawingId: customDrawingId,
            }),
          ],
        })
      );
    });

    it('should fallback to drawing.id for children when parent estimateLineItem.drawingId is not provided', () => {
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
          },
        ],
      };

      expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          id: '123456',
          drawingId: 'draw_123',
          children: [
            expect.objectContaining({
              id: 'Child_1234',
              drawingId: 'draw_123',
            }),
          ],
        })
      );
    });

    it('should set children drawingId to null when parent drawingId and drawing are not provided', () => {
      const activeTakeoff = <ActiveTakeoff>{
        id: '123456',
        pricing: <TakeoffPricing>{},
        labor: <TakeoffLabor>{},
      };

      const partialLineItem = <any>{
        children: [
          {
            id: 'Child_1234',
          },
        ],
      };

      expect(mapToEstimateLineItem(activeTakeoff, null, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          id: '123456',
          drawingId: null,
          children: [
            expect.objectContaining({
              id: 'Child_1234',
              drawingId: null,
            }),
          ],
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
            laborType: LaborUnits.TrimbleLabor,
            laborOrigin: LaborOrigin.CompanyDefined,
          },
        ],
      };

      expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          id: '123456',
          children: [
            expect.objectContaining({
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
              laborType: LaborUnits.TrimbleLabor,
              laborOrigin: LaborOrigin.CompanyDefined,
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

      expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          id: '123456',
          children: [
            expect.objectContaining({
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

    it('should set the child unitPrice to the unitPrice if it has been set', () => {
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
            unitPrice: 100,
          },
        ],
      };

      expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          id: '123456',
          children: [
            expect.objectContaining({
              id: 'Child_1234',
              unitPrice: 100,
            }),
          ],
        })
      );
    });

    it('should set the child priceOrigin to the priceOrigin if it has been set', () => {
      const activeTakeoff = <ActiveTakeoff>{
        id: '123456',
        pricing: <TakeoffPricing>{},
        labor: <TakeoffLabor>{},
      };

      const drawing = {
        id: 'draw_123',
        name: 'Test Drawing',
      } as Drawing;

      const partialLineItem = {
        children: [
          {
            id: 'Child_1234',
            unitPrice: 100,
            priceOrigin: PriceOrigin.CompanyDefined,
          },
        ],
      } as Partial<EstimateLineItem>;

      expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          id: '123456',
          children: [
            expect.objectContaining({
              id: 'Child_1234',
              unitPrice: 100,
              priceOrigin: PriceOrigin.CompanyDefined,
            }),
          ],
        })
      );
    });

    it('should set the child discountMultiplier to 1 when no custom discountMultiplier is set', () => {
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

      expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          id: '123456',
          children: [
            expect.objectContaining({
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

    it('should set the discountMultiplier from the custom discountMultiplier if it has been set', () => {
      const activeTakeoff = <ActiveTakeoff>{
        id: '123456',
        pricing: <TakeoffPricing>{},
        labor: <TakeoffLabor>{},
      };

      const drawing = <Drawing>{
        id: 'draw_123',
        name: 'Test Drawing',
      };

      const partialLineItem = {
        children: [
          {
            id: 'Child_1234',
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
            discountMultiplier: 5,
          },
        ],
      } as Partial<EstimateLineItem>;

      expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          id: '123456',
          children: [
            expect.objectContaining({
              id: 'Child_1234',
              catalog: 'Assemblies',
              catalogNumber: 'AC-STL-14/2-SOL-90D',
              discountMultiplier: 5,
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

    it('should set the child laborOrigin to the laborOrigin if it has been set', () => {
      const activeTakeoff = <ActiveTakeoff>{
        id: '123456',
        pricing: <TakeoffPricing>{},
        labor: <TakeoffLabor>{},
      };

      const drawing: Drawing = {
        id: 'draw_123',
        name: 'Test Drawing',
      } as Drawing;

      const partialLineItem: Partial<EstimateLineItem> = {
        children: [
          {
            id: 'Child_1234',
            labor: 20.2,
            laborOrigin: LaborOrigin.CompanyDefined,
          },
        ],
      } as Partial<EstimateLineItem>;

      expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          id: '123456',
          children: [
            expect.objectContaining({
              id: 'Child_1234',
              labor: 20.2,
              laborOrigin: LaborOrigin.CompanyDefined,
            }),
          ],
        })
      );
    });

    it('should set the child laborType to the laborType if it has been set', () => {
      const activeTakeoff = <ActiveTakeoff>{
        id: '123456',
        pricing: <TakeoffPricing>{},
        labor: <TakeoffLabor>{},
      };

      const drawing: Drawing = {
        id: 'draw_123',
        name: 'Test Drawing',
      } as Drawing;

      const partialLineItem: Partial<EstimateLineItem> = {
        children: [
          {
            id: 'Child_1234',
            labor: 20.2,
            laborType: LaborUnits.TrimbleLabor,
          },
        ],
      } as Partial<EstimateLineItem>;

      expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          id: '123456',
          children: [
            expect.objectContaining({
              id: 'Child_1234',
              labor: 20.2,
              laborType: LaborUnits.TrimbleLabor,
            }),
          ],
        })
      );
    });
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

    const partialLineItem = {
      catalog: Catalog.Custom,
      id: 'Line_1234',
      componentProperties: { installationType: 'installation-type' },
    };

    expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
      expect.objectContaining({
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

  it('should set the drawingId to null if drawing is null', () => {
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

    const partialLineItem = {
      catalog: Catalog.Custom,
      id: 'Line_1234',
      componentProperties: { installationType: 'installation-type' },
    };

    expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
      expect.objectContaining({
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
        drawingId: null,
        estimateId: 'EST_1234',
      })
    );
  });

  it('should set the unitPrice to takeoff price if the price or discount is not a company defined value ', () => {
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

    const partialLineItem = {
      catalog: Catalog.Custom,
      id: 'Line_1234',
      componentProperties: { installationType: 'installation-type' },
      unitPrice: 3.89,
    } as Partial<EstimateLineItem>;

    expect(mapToEstimateLineItem(activeTakeoff, null, 'EST_1234', partialLineItem)).toEqual(
      expect.objectContaining({
        id: 'Line_1234',
        unitPrice: 3.89,
        drawingId: null,
        estimateId: 'EST_1234',
      })
    );
  });

  [
    { unitPrice: 0, priceOrigin: PriceOrigin.CompanyDefined },
    { unitPrice: 5.0, priceOrigin: PriceOrigin.CompanyDiscounted },
  ].forEach((args) => {
    it('should set the unitPrice to estimateLineItem unitPrice value if is a Company defined value', () => {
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

      const partialLineItem = {
        catalog: Catalog.Custom,
        id: 'Line_1234',
        componentProperties: { installationType: 'installation-type' },
        unitPrice: args.unitPrice,
        priceOrigin: args.priceOrigin,
      } as Partial<EstimateLineItem>;

      expect(mapToEstimateLineItem(activeTakeoff, null, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          id: 'Line_1234',
          unitPrice: args.unitPrice,
          drawingId: null,
          estimateId: 'EST_1234',
        })
      );
    });
  });

  it('should set the priceOrigin to estimateLineItem priceOrigin value', () => {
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

    const partialLineItem = {
      catalog: Catalog.Custom,
      id: 'Line_1234',
      componentProperties: { installationType: 'installation-type' },
      priceOrigin: PriceOrigin.CompanyDefined,
    } as Partial<EstimateLineItem>;

    expect(mapToEstimateLineItem(activeTakeoff, null, 'EST_1234', partialLineItem)).toEqual(
      expect.objectContaining({
        priceOrigin: PriceOrigin.CompanyDefined,
        drawingId: null,
        estimateId: 'EST_1234',
      })
    );
  });

  [0, 1, 0.5].forEach((discountMultiplier) => {
    it('should set the discountMultiplier to the value from estimate line item', () => {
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

      const partialLineItem = {
        catalog: Catalog.Custom,
        id: 'Line_1234',
        componentProperties: { installationType: 'installation-type' },
        discountMultiplier,
      } as Partial<EstimateLineItem>;

      expect(mapToEstimateLineItem(activeTakeoff, null, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          discountMultiplier,
          drawingId: null,
          estimateId: 'EST_1234',
        })
      );
    });
  });

  [null, undefined].forEach((discountMultiplier) => {
    it(`should set the discountMultiplier to 1 when discount multiplier in estimate line item is ${JSON.stringify(
      discountMultiplier
    )}`, () => {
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

      const partialLineItem = {
        catalog: Catalog.Custom,
        id: 'Line_1234',
        componentProperties: { installationType: 'installation-type' },
        discountMultiplier,
      } as Partial<EstimateLineItem>;

      expect(mapToEstimateLineItem(activeTakeoff, null, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          discountMultiplier: 1,
          drawingId: null,
          estimateId: 'EST_1234',
        })
      );
    });
  });

  it('should set the laborOrigin to estimateLineItem laborOrigin value', () => {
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

    const partialLineItem = {
      catalog: Catalog.Custom,
      id: 'Line_1234',
      componentProperties: { installationType: 'installation-type' },
      laborOrigin: LaborOrigin.CompanyDefined,
    } as Partial<EstimateLineItem>;

    expect(mapToEstimateLineItem(activeTakeoff, null, 'EST_1234', partialLineItem)).toEqual(
      expect.objectContaining({
        laborOrigin: LaborOrigin.CompanyDefined,
        drawingId: null,
        estimateId: 'EST_1234',
      })
    );
  });

  it('should set the laborType to estimateLineItem laborType value', () => {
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

    const partialLineItem = {
      catalog: Catalog.Custom,
      id: 'Line_1234',
      componentProperties: { installationType: 'installation-type' },
      laborType: LaborUnits.TrimbleLabor,
    } as Partial<EstimateLineItem>;

    expect(mapToEstimateLineItem(activeTakeoff, null, 'EST_1234', partialLineItem)).toEqual(
      expect.objectContaining({
        laborType: LaborUnits.TrimbleLabor,
        drawingId: null,
        estimateId: 'EST_1234',
      })
    );
  });

  describe('drawingId handling', () => {
    it('should prioritize estimateLineItem.drawingId when provided', () => {
      const activeTakeoff = <ActiveTakeoff>{
        id: '123456',
        catalogNumber: 'catalog-number-1',
        description: 'description',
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
      };

      const drawing = <any>{
        id: 'draw_123',
        name: 'Test Drawing',
      };

      const customDrawingId = 'custom_drawing_id';
      const partialLineItem = { drawingId: customDrawingId };

      expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          drawingId: customDrawingId,
        })
      );
    });

    it('should fallback to drawing.id when estimateLineItem.drawingId is not provided', () => {
      const activeTakeoff = <ActiveTakeoff>{
        id: '123456',
        catalogNumber: 'catalog-number-1',
        description: 'description',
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
      };

      const drawing = <any>{
        id: 'draw_123',
        name: 'Test Drawing',
      };

      const partialLineItem = {};

      expect(mapToEstimateLineItem(activeTakeoff, drawing, 'EST_1234', partialLineItem)).toEqual(
        expect.objectContaining({
          drawingId: 'draw_123',
        })
      );
    });

    it('should fallback to null when neither estimateLineItem.drawingId nor drawing is provided', () => {
      const activeTakeoff = <ActiveTakeoff>{
        id: '123456',
        catalogNumber: 'catalog-number-1',
        description: 'description',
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
      };

      const drawing = null;
      const partialLineItem = {};
      const estimateId = 'EST_1234';

      expect(mapToEstimateLineItem(activeTakeoff, drawing, estimateId, partialLineItem)).toEqual(
        expect.objectContaining({
          drawingId: null,
        })
      );
    });
  });
});
