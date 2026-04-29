import { TestBed } from '@angular/core/testing';
import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import {
  AssemblyItemSourceType,
} from '@hcworkspace/shared/content/provider/model';
import { discoveryItemMapper } from '@hcworkspace/shared/estimating/content/topaz/util';
import { LaborHelperService } from '@hcworkspace/shared/estimating/content-provider/item-library/util';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { WorkbenchAssemblyContentItemMapper } from './workbench-assembly-content-item-mapper';

describe('WorkbenchAssemblyContentItemMapper', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        WorkbenchAssemblyContentItemMapper,
        {
          provide: LaborHelperService,
          useValue: {
            getCustomItemLaborValueFromLaborValues: jasmine
              .createSpy('getCustomItemLaborValueFromLaborValues')
              .and.returnValue(11),
          },
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(WorkbenchAssemblyContentItemMapper);
    expect(subject).toBeTruthy();
  });

  describe('mapAssemblyDetailsToContentItem', () => {
    it('should map assembly details and default assembly category and item id', () => {
      const subject = TestBed.inject(WorkbenchAssemblyContentItemMapper);
      const laborHelperService = TestBed.inject(LaborHelperService);
      const customLaborSpy = laborHelperService.getCustomItemLaborValueFromLaborValues as jasmine.Spy;
      const discoveryLaborSpy = spyOn(discoveryItemMapper, 'laborHoursFromLaborValue').and.returnValue(22);

      const assembly = {
        name: 'Assembly A',
        assemblyType: AssemblyType.Count,
        designationKey: 'designation-key',
        components: [
          {
            componentId: 'cmp-1',
            componentName: 'NULL',
            productName: 'Component 1',
            productClass: 'pc1',
            manufacturerName: 'manu',
            installationType: 'inst',
            material: 'steel',
            color: 'red',
            finish: 'matte',
            catalogNumber: 'cat-1',
            quantity: 2,
            measureType: ItemMeasureType.Count,
            pricing: { uomQuantity: 3, list: 10 },
            labor: { uomQuantity: 4, value: 5, laborValues: { x: 1 } },
            traser: { column3Price: 7 },
            catalog: 'catalog-a',
            frequency: 2,
            calculationType: CalculationBaseType.Count,
            isQuotedItem: true,
            upc: 'upc-1',
            tsi: 'tsi-1',
            source: 'other',
            accubid: { labor: 9 },
          },
          {
            componentId: 'cmp-2',
            componentName: 'Not Specified',
            productName: 'Component 2',
            productClass: 'pc2',
            catalogNumber: 'cat-2',
            quantity: 1,
            measureType: ItemMeasureType.Length,
            pricing: { uomQuantity: 1 },
            labor: { uomQuantity: 1, laborValues: {} },
            traser: { column3Price: 8 },
            catalog: 'catalog-a',
            frequency: 1,
            calculationType: CalculationBaseType.Length,
            source: AssemblyItemSourceType.ContentListManager,
          },
        ],
      };

      const result = subject.mapAssemblyDetailsToContentItem(
        'assembly-id-from-param',
        assembly,
        'topaz',
        LaborUnits.TrimbleLabor
      );

      expect(result.assemblyCategory).toBe(AssemblyCategory.Assembly);
      expect(result.itemId).toBe('assembly-id-from-param');
      expect(result.itemDescription).toBe('Assembly A');
      expect(result.designationKey).toBe('designation-key');
      expect(result.catalog).toBe('topaz');
      expect(result.assemblyType).toBe(AssemblyType.LengthAndCount);
      expect(result.measureType).toBe(ItemMeasureType.Length);
      expect(result.children.length).toBe(2);
      expect(result.children[0]).toEqual(
        jasmine.objectContaining({
          itemId: 'cmp-1',
          itemDescription: 'Component 1',
          size: 'No Size',
          unitPrice: 10,
          laborHours: 22,
          assemblyItemCalculationBase: CalculationBaseType.Count,
          assemblyItemFrequency: 2,
        })
      );
      expect(result.children[1]).toEqual(
        jasmine.objectContaining({
          itemId: 'cmp-2',
          size: 'No Size',
          unitPrice: 8,
          laborHours: 11,
          assemblyItemCalculationBase: CalculationBaseType.Length,
        })
      );

      expect(discoveryLaborSpy).toHaveBeenCalled();
      expect(customLaborSpy).toHaveBeenCalled();
    });

    it('should use assemblyId from assembly object and map from items when components is missing', () => {
      const subject = TestBed.inject(WorkbenchAssemblyContentItemMapper);
      spyOn(discoveryItemMapper, 'laborHoursFromLaborValue').and.returnValue(3);

      const assembly = {
        assemblyId: 'assembly-id-from-object',
        name: 'Assembly B',
        assemblyType: AssemblyType.Count,
        assemblyCategory: AssemblyCategory.Designation,
        items: [
          {
            componentId: 'cmp-3',
            componentName: '2 inch',
            productName: 'Component 3',
            productClass: 'pc3',
            quantity: 1,
            frequency: 1,
            measureType: ItemMeasureType.Count,
            calculationType: CalculationBaseType.Count,
            labor: { laborValues: {} },
          },
        ],
      };

      const result = subject.mapAssemblyDetailsToContentItem(
        'fallback-id',
        assembly,
        'workbench',
        LaborUnits.TrimbleLabor
      );

      expect(result.itemId).toBe('assembly-id-from-object');
      expect(result.assemblyCategory).toBe(AssemblyCategory.Designation);
      expect(result.children[0].size).toBe('2 inch');
      expect(result.assemblyType).toBe(AssemblyType.Count);
      expect(result.measureType).toBe(ItemMeasureType.Count);
    });

    it('should keep given assembly type when there are no children', () => {
      const subject = TestBed.inject(WorkbenchAssemblyContentItemMapper);

      const result = subject.mapAssemblyDetailsToContentItem(
        'assembly-id',
        {
          name: 'Assembly C',
          assemblyType: AssemblyType.Length,
          components: [],
        },
        'catalog-c',
        LaborUnits.TrimbleLabor
      );

      expect(result.children).toEqual([]);
      expect(result.assemblyType).toBe(AssemblyType.Length);
      expect(result.measureType).toBe(ItemMeasureType.Length);
    });
  });
});
