import { AssembliesHelper } from './assemblies.helper';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { AssemblyItemUi, ContentListItem, MeasureType, OperationType, TopazItem, ItemRequest, CalculationBaseType } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { is } from 'date-fns/locale';

describe('AssembliesHelper', () => {
  describe('updateTopazAssemblyItems', () => {
    it('should update discovery items and topaz items to assembly items', () => {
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
            catalogNumber: 'catalogNumber',
            color: 'color',
            finish: 'finish',
            itemType: '',
            installationType: 'installationType',
            laborValues: undefined,
            manufacturerName: 'manufacturerName',
            material: 'material',
            modelSources: [],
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
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
          isQuotedItem: false,
        },
      ];

      const result = AssembliesHelper.updateTopazAssemblyItems(discoveryItemsResponses, topazItems);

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
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
          isQuotedItem: false,
        },
      ]);
    });
  });

  describe('updateContentListAssemblyItems', () => {
    it('should update content list items to assembly items', () => {
      const updatedContentListItems: ContentListItem[] = [
        {
          id: '1',
          description: 'Updated Item 1',
          itemProps: {
            measureType: 'Count',
            size: '10',
            unitPrice: 100,
            laborHours: 2,
            priceQuantity: 1,
            laborQuantity: 1,
          },
          listId: ''
        },
        {
          id: '2',
          description: 'Updated Item 2',
          itemProps: {
            measureType: 'Length',
            size: '20',
            unitPrice: 200,
            laborHours: 4,
            priceQuantity: 2,
            laborQuantity: 2,
          },
          listId: ''
        },
      ];

      const currentContentListAssemblyItems: AssemblyItemUi[] = [
        {
          id: '1',
          sourceId: '1',
          itemDescription: 'Original Item 1',
          measureType: MeasureType.Length,
          size: '5',
          price: 50,
          labor: 1,
          priceUnit: 1,
          laborUnit: 1,
          source: '',
          calculationBase: CalculationBaseType.Length,
          quantity: 1,
          frequency: 1,
          sanitizedProps: {},
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
          isQuotedItem: false,
        },
        {
          id: '2',
          sourceId: '2',
          itemDescription: 'Original Item 2',
          measureType: MeasureType.Length,
          size: '15',
          price: 150,
          labor: 3,
          priceUnit: 1,
          laborUnit: 1,
          source: '',
          calculationBase: CalculationBaseType.Length,
          quantity: 2,
          frequency: 2,
          sanitizedProps: {},
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
          isQuotedItem: false,
        },
      ];

      const result = AssembliesHelper.updateContentListAssemblyItems(updatedContentListItems, currentContentListAssemblyItems);

      expect(result).toEqual([
        {
          id: '1',
          sourceId: '1',
          itemDescription: 'Updated Item 1',
          measureType: MeasureType.Count,
          size: '10',
          price: 100,
          labor: 2,
          priceUnit: 1,
          laborUnit: 1,
          source: '',
          calculationBase: CalculationBaseType.Length,
          quantity: 1,
          frequency: 1,
          sanitizedProps: {},
          catalogNumber: undefined,
          manufacturerName: undefined,
          installationType: null,
          color: null,
          material: undefined,
          finish: null,
          isQuotedItem: false,
        },
        {
          id: '2',
          sourceId: '2',
          itemDescription: 'Updated Item 2',
          measureType: MeasureType.Length,
          size: '20',
          price: 200,
          labor: 4,
          priceUnit: 2,
          laborUnit: 2,
          source: '',
          calculationBase: CalculationBaseType.Length,
          quantity: 2,
          frequency: 2,
          sanitizedProps: {},
          catalogNumber: undefined,
          manufacturerName: undefined,
          installationType: null,
          color: null,
          material: undefined,
          finish: null,
          isQuotedItem: false,
        },
      ]);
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
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
          isQuotedItem: false,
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
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
          isQuotedItem: false,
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
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
          isQuotedItem: false,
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
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
          isQuotedItem: false,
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
            isQuotedItem: false,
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
            isQuotedItem: false,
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
