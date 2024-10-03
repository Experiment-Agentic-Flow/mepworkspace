import { AssembliesHelper } from './assemblies.helper';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { AssemblyItemUi, ContentListItem, MeasureType, OperationType, TopazItem, ItemRequest, CalculationBaseType } from '@hcworkspace/shared/estimating/custom-assemblies/model';

describe('AssembliesHelper', () => {
  describe('convertTopazResponseToAssemblyItemUi', () => {
    it('should convert discovery items and topaz items to assembly items', () => {
      const discoveryItemsResponses: DiscoveryItem[][] = [
        [
          {
            id: '1',
            itemDescription: 'Item 1',
            size: '10',
            measureType: 'Length',
            unitPrice: 100,
            laborHours: 2,
            priceQuantity: 1,
            laborQuantity: 1,
            catalogNumber: '',
            color: '',
            finish: '',
            itemType: '',
            installationType: '',
            laborValues: undefined,
            manufacturerName: '',
            material: '',
            modelSources: []
          },
        ],
      ];

      const topazItems: AssemblyItemUi[] = [
        {
          id: '1',
          sourceId: '1',
          itemDescription: '',
          measureType: MeasureType.Length,
          size: '',
          price: 0,
          labor: 0,
          priceUnit: 0,
          laborUnit: 0,
          source: '',
          calculationBase: CalculationBaseType.Length,
          quantity: 0,
          frequency: 0,
          sanitizedProps: {},
        },
      ];

      const result = AssembliesHelper.convertTopazResponseToAssemblyItemUi(discoveryItemsResponses, topazItems);

      expect(result).toEqual([
        {
          id: '1',
          sourceId: '1',
          itemDescription: 'Item 1',
          measureType: MeasureType.Length,
          size: '10',
          price: 100,
          labor: 2,
          priceUnit: 1,
          laborUnit: 1,
          source: '',
          calculationBase: CalculationBaseType.Length,
          quantity: 0,
          frequency: 0,
          sanitizedProps: {},
        },
      ]);
    });
  });

  describe('convertContentListItemToAssemblyItemUi', () => {
    it('should convert content list item to assembly item', () => {
      const contentListItem: ContentListItem = {
        description: 'Item 1',
        itemProps: {
          measureType: 'Length',
          size: '10',
          unitPrice: 100,
          laborHours: 2,
          priceQuantity: 1,
          laborQuantity: 1,
        },
        id: '',
        listId: ''
      };

      const item: AssemblyItemUi = {
        id: '1',
        sourceId: '1',
        itemDescription: '',
        measureType: MeasureType.Length,
        size: '',
        price: 0,
        labor: 0,
        priceUnit: 0,
        laborUnit: 0,
        source: '',
        calculationBase: CalculationBaseType.Length,
        quantity: 0,
        frequency: 0,
        sanitizedProps: {},
      };

      const result = AssembliesHelper.convertContentListItemToAssemblyItemUi(contentListItem, item);

      expect(result).toEqual({
        id: '1',
        sourceId: '1',
        itemDescription: 'Item 1',
        measureType: MeasureType.Length,
        size: '10',
        price: 100,
        labor: 2,
        priceUnit: 1,
        laborUnit: 1,
        source: '',
        calculationBase: CalculationBaseType.Length,
        quantity: 0,
        frequency: 0,
        sanitizedProps: {},
      });
    });
  });

  describe('convertTopazItemToAssemblyItemUi', () => {
    it('should convert topaz item to assembly item', () => {
      const topazItem: TopazItem = {
        id: '1',
        itemDescription: 'Item 1',
        measureType: MeasureType.Length,
        size: '10',
        price: 100,
        labor: 2,
        priceUnit: 1,
        laborUnit: 1,
      };

      const item: AssemblyItemUi = {
        id: '1',
        sourceId: '1',
        itemDescription: '',
        measureType: MeasureType.Length,
        size: '',
        price: 0,
        labor: 0,
        priceUnit: 0,
        laborUnit: 0,
        source: '',
        calculationBase: CalculationBaseType.Length,
        quantity: 0,
        frequency: 0,
        sanitizedProps: {},
      };

      const result = AssembliesHelper.convertTopazItemToAssemblyItemUi(topazItem, item);

      expect(result).toEqual({
        id: '1',
        sourceId: '1',
        itemDescription: 'Item 1',
        measureType: MeasureType.Length,
        size: '10',
        price: 100,
        labor: 2,
        priceUnit: 1,
        laborUnit: 1,
        source: '',
        calculationBase: CalculationBaseType.Length,
        quantity: 0,
        frequency: 0,
        sanitizedProps: {},
      });
    });
  });

  describe('computeItemRequests', () => {
    it('should compute item requests for created, updated, and deleted items', () => {
      const updatedAssemblyItems: AssemblyItemUi[] = [
        {
          id: '1',
          sourceId: '1',
          itemDescription: 'Updated Item 1',
          measureType: MeasureType.Length,
          size: '10',
          price: 100,
          labor: 2,
          priceUnit: 1,
          laborUnit: 1,
          source: '',
          calculationBase: CalculationBaseType.Length,
          quantity: 0,
          frequency: 0,
          sanitizedProps: {},
        },
        {
          id: '2',
          sourceId: '2',
          itemDescription: 'New Item 2',
          measureType: MeasureType.Length,
          size: '20',
          price: 200,
          labor: 4,
          priceUnit: 2,
          laborUnit: 2,
          source: '',
          calculationBase: CalculationBaseType.Length,
          quantity: 0,
          frequency: 0,
          sanitizedProps: {},
        },
      ];

      const originalAssemblyItems: AssemblyItemUi[] = [
        {
          id: '1',
          sourceId: '1',
          itemDescription: 'Original Item 1',
          measureType: MeasureType.Length,
          size: '10',
          price: 100,
          labor: 2,
          priceUnit: 1,
          laborUnit: 1,
          source: '',
          calculationBase: CalculationBaseType.Length,
          quantity: 0,
          frequency: 0,
          sanitizedProps: {},
        },
        {
          id: '3',
          sourceId: '3',
          itemDescription: 'Original Item 3',
          measureType: MeasureType.Length,
          size: '30',
          price: 300,
          labor: 6,
          priceUnit: 3,
          laborUnit: 3,
          source: '',
          calculationBase: CalculationBaseType.Length,
          quantity: 0,
          frequency: 0,
          sanitizedProps: {},
        },
      ];

      const result = AssembliesHelper.computeItemRequests(updatedAssemblyItems, originalAssemblyItems);

      expect(result).toEqual([
        {
          operation: OperationType.Create,
          itemId: null,
          item: {
            sourceId: '2',
            source: '',
            calculationBase: CalculationBaseType.Length,
            quantity: 0,
            frequency: 0,
            sanitizedProps: {},
          },
        },
        {
          operation: OperationType.Update,
          itemId: '1',
          item: {
            sourceId: '1',
            source: '',
            calculationBase: CalculationBaseType.Length,
            quantity: 0,
            frequency: 0,
            sanitizedProps: {},
          },
        },
        {
          operation: OperationType.Delete,
          itemId: '3',
          item: null,
      },
      ]);
    });
  });
});