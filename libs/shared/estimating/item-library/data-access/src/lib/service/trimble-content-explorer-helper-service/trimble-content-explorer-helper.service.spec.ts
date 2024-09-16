import { TestBed } from '@angular/core/testing';
import { CalculationBaseType, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { AssemblyItemUi, ItemSourceType, MeasureType } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { DiscountOrigin, LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import {
  ExtendedDiscoveryItem,
  TrimbleContentListItem,
  TrimbleContentProps,
} from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { TrimbleContentExplorerHelperService } from './trimble-content-explorer-helper.service';
import { LaborValues } from '@hcworkspace/shared/content/provider/model';

describe('Service: RegionsIndustriesHelper', () => {
  let service: TrimbleContentExplorerHelperService;

  const discoveryItem: DiscoveryItem = {
    id: '548730',
    itemDescription: 'testItem',
    laborHours: 30,
    unitPrice: 50,
  } as DiscoveryItem;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TrimbleContentExplorerHelperService],
    });
    service = TestBed.inject(TrimbleContentExplorerHelperService);
  });

  it('should be created', () => {
    const subject = TestBed.inject(TrimbleContentExplorerHelperService);
    expect(subject).toBeTruthy();
  });

  describe('calculateCustomProperties', () => {
    it('should return ExtendedDiscoveryItem with default values if no extended data exist', () => {
      const extendedDiscoveryItem: ExtendedDiscoveryItem = {
        id: '548730',
        itemDescription: 'testItem',
        laborHours: 30,
        unitPrice: 50,
        discountMultiplier: 1,
        netPrice: 50,
        customLabor: 30,
        extendedDataId: undefined,
        customLaborManuallyChanged: false,
        netPriceManuallyChanged: false,
        discountMultiplierManuallyChanged: false,
      } as ExtendedDiscoveryItem;

      const result = service.calculateCustomProperties(discoveryItem, undefined);

      expect(result).toEqual(extendedDiscoveryItem);
    });

    [null, undefined].forEach((laborHours) => {
      it(`should return ExtendedDiscoveryItem with laborHours=${laborHours} when topaz values cannot be converted to number and no extended data exists`, () => {
        const discoveryItem: DiscoveryItem = {
          id: '548730',
          itemDescription: 'testItem',
          laborHours: laborHours,
          unitPrice: 12,
        } as DiscoveryItem;

        const extendedDiscoveryItem: ExtendedDiscoveryItem = {
          id: '548730',
          itemDescription: 'testItem',
          laborHours: laborHours,
          unitPrice: 12,
          discountMultiplier: 1,
          netPrice: 12,
          customLabor: laborHours,
          extendedDataId: undefined,
          customLaborManuallyChanged: false,
          netPriceManuallyChanged: false,
          discountMultiplierManuallyChanged: false,
        } as ExtendedDiscoveryItem;

        const result = service.calculateCustomProperties(discoveryItem, undefined);

        expect(result).toEqual(extendedDiscoveryItem);
      });
    });

    it('should return Extended discovery item with updated labour values if extended labour data exists', () => {
      const trimbleContentListItem: TrimbleContentListItem = {
        id: '87269',
        listId: '5423972',
        itemProps: {
          customLabor: 90,
        } as TrimbleContentProps,
      } as TrimbleContentListItem;

      const extendedDiscoveryItem: ExtendedDiscoveryItem = {
        id: '548730',
        itemDescription: 'testItem',
        laborHours: 30,
        unitPrice: 50,
        discountMultiplier: 1,
        netPrice: 50,
        customLabor: 90,
        extendedDataId: '87269',
        customLaborManuallyChanged: true,
        netPriceManuallyChanged: false,
        discountMultiplierManuallyChanged: false,
      } as ExtendedDiscoveryItem;

      const result = service.calculateCustomProperties(discoveryItem, trimbleContentListItem);

      expect(result).toEqual(extendedDiscoveryItem);
    });

    describe('netPrice', () => {
      it('should return extendedDiscoveryItem with updated netPrice values and calculate discountMultiplier if extended netPrice data exists', () => {
        const trimbleContentListItem: TrimbleContentListItem = {
          id: '87269',
          listId: '5423972',
          itemProps: {
            netPrice: 90,
          } as TrimbleContentProps,
        } as TrimbleContentListItem;

        const extendedDiscoveryItem: ExtendedDiscoveryItem = {
          id: '548730',
          itemDescription: 'testItem',
          laborHours: 30,
          unitPrice: 50,
          discountMultiplier: 1.8,
          netPrice: 90,
          customLabor: 30,
          extendedDataId: '87269',
          customLaborManuallyChanged: false,
          netPriceManuallyChanged: true,
          discountMultiplierManuallyChanged: false,
        } as ExtendedDiscoveryItem;

        const result = service.calculateCustomProperties(discoveryItem, trimbleContentListItem);

        expect(result).toEqual(extendedDiscoveryItem);
      });

      it('should return extendedDiscoveryItem with updated netPrice values and set discountMultiplier to default value if unit price is not set', () => {
        const discoveryItem: DiscoveryItem = {
          id: '548730',
          itemDescription: 'testItem',
          laborHours: 30,
          unitPrice: null,
        } as DiscoveryItem;

        const trimbleContentListItem: TrimbleContentListItem = {
          id: '87269',
          listId: '5423972',
          itemProps: {
            netPrice: 90,
          } as TrimbleContentProps,
        } as TrimbleContentListItem;

        const extendedDiscoveryItem: ExtendedDiscoveryItem = {
          id: '548730',
          itemDescription: 'testItem',
          laborHours: 30,
          unitPrice: null,
          discountMultiplier: 1,
          netPrice: 90,
          customLabor: 30,
          extendedDataId: '87269',
          customLaborManuallyChanged: false,
          netPriceManuallyChanged: true,
          discountMultiplierManuallyChanged: false,
        } as ExtendedDiscoveryItem;

        const result = service.calculateCustomProperties(discoveryItem, trimbleContentListItem);

        expect(result).toEqual(extendedDiscoveryItem);
      });
    });

    describe('discountMultiplier', () => {
      it('should return extendedDiscoveryItem with updated discountMultiplier values and calculate netPrice if extended discountMultiplier data exists', () => {
        const trimbleContentListItem: TrimbleContentListItem = {
          id: '87269',
          listId: '5423972',
          itemProps: {
            discountMultiplier: 20,
          } as TrimbleContentProps,
        } as TrimbleContentListItem;

        const extendedDiscoveryItem: ExtendedDiscoveryItem = {
          id: '548730',
          itemDescription: 'testItem',
          laborHours: 30,
          unitPrice: 50,
          discountMultiplier: 20,
          netPrice: 1000,
          customLabor: 30,
          extendedDataId: '87269',
          customLaborManuallyChanged: false,
          netPriceManuallyChanged: false,
          discountMultiplierManuallyChanged: true,
        } as ExtendedDiscoveryItem;

        const result = service.calculateCustomProperties(discoveryItem, trimbleContentListItem);

        expect(result).toEqual(extendedDiscoveryItem);
      });

      it('should return extendedDiscoveryItem with updated discountMultiplier values and set netPrice to default value if unitPrice is not set', () => {
        const discoveryItem: DiscoveryItem = {
          id: '548730',
          itemDescription: 'testItem',
          laborHours: 30,
          unitPrice: null,
        } as DiscoveryItem;

        const trimbleContentListItem: TrimbleContentListItem = {
          id: '87269',
          listId: '5423972',
          itemProps: {
            discountMultiplier: 20,
          } as TrimbleContentProps,
        } as TrimbleContentListItem;

        const extendedDiscoveryItem: ExtendedDiscoveryItem = {
          id: '548730',
          itemDescription: 'testItem',
          laborHours: 30,
          unitPrice: null,
          discountMultiplier: 20,
          netPrice: null,
          customLabor: 30,
          extendedDataId: '87269',
          customLaborManuallyChanged: false,
          netPriceManuallyChanged: false,
          discountMultiplierManuallyChanged: true,
        } as ExtendedDiscoveryItem;

        const result = service.calculateCustomProperties(discoveryItem, trimbleContentListItem);

        expect(result).toEqual(extendedDiscoveryItem);
      });
    });
  });

  describe('configureContentItem', () => {
    it('should return the correctly mapped content item with custom net price', () => {
      const contentItem = {
        catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
        catalogNumber: 'catalog-number-1',
        itemId: 'id-1',
        itemDescription: 'item-description-1',
        itemType: 'item-type-1',
        installationType: 'installation-type-1',
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
        laborHours: 10,
        laborQuantity: 100,
        manufacturerName: 'manufacturer-name-1',
        measureType: ItemMeasureType.Length,
        priceQuantity: 100,
        size: 'size-1',
        unitPrice: 1000,
        itemProps: { componentProp: 'value' },
      } as ContentItem;

      const extendedItem: ExtendedDiscoveryItem = {
        netPrice: 2000,
        discountMultiplier: 2,
        customLabor: 10,
        customLaborManuallyChanged: false,
        netPriceManuallyChanged: false,
      } as ExtendedDiscoveryItem;

      const laborUnit = LaborUnits.TrimbleLabor;

      const result = service.configureContentItem(contentItem, extendedItem, laborUnit);

      expect(result).toEqual(
        expect.objectContaining({
          catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
          catalogNumber: 'catalog-number-1',
          itemDescription: 'item-description-1',
          itemId: 'id-1',
          itemType: 'item-type-1',
          installationType: 'installation-type-1',
          material: 'material-1',
          color: 'color-1',
          finish: 'finish-1',
          laborHours: 10,
          manufacturerName: 'manufacturer-name-1',
          measureType: ItemMeasureType.Length,
          priceQuantity: 100,
          laborQuantity: 100,
          size: 'size-1',
          unitPrice: 1000,
          netPrice: 2000,
          itemProps: { componentProp: 'value' },
          discountMultiplier: 2,
          priceOrigin: null,
          laborType: LaborUnits.TrimbleLabor,
          laborOrigin: null,
          discountOrigin: null,
        })
      );
    });

    it('should return the correctly mapped content item with custom labor', () => {
      const contentItem = {
        catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
        catalogNumber: 'catalog-number-1',
        itemId: 'id-1',
        itemDescription: 'item-description-1',
        itemType: 'item-type-1',
        installationType: 'installation-type-1',
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
        laborHours: 10,
        laborQuantity: 100,
        manufacturerName: 'manufacturer-name-1',
        measureType: ItemMeasureType.Length,
        priceQuantity: 100,
        size: 'size-1',
        unitPrice: 1000,
        itemProps: { componentProp: 'value' },
      } as ContentItem;

      const extendedItem: ExtendedDiscoveryItem = {
        netPrice: 1000,
        discountMultiplier: 1,
        customLabor: 60,
        customLaborManuallyChanged: true,
        laborValues: {},
      } as ExtendedDiscoveryItem;

      const laborUnit = LaborUnits.TrimbleLabor;

      const result = service.configureContentItem(contentItem, extendedItem, laborUnit);

      expect(result).toEqual(
        expect.objectContaining({
          catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
          catalogNumber: 'catalog-number-1',
          itemDescription: 'item-description-1',
          itemId: 'id-1',
          itemType: 'item-type-1',
          installationType: 'installation-type-1',
          material: 'material-1',
          color: 'color-1',
          finish: 'finish-1',
          laborHours: 60,
          manufacturerName: 'manufacturer-name-1',
          measureType: ItemMeasureType.Length,
          priceQuantity: 100,
          laborQuantity: 100,
          size: 'size-1',
          unitPrice: 1000,
          netPrice: 1000,
          itemProps: { componentProp: 'value' },
          discountMultiplier: 1,
          priceOrigin: null,
          laborType: LaborUnits.TrimbleLabor,
          laborOrigin: LaborOrigin.CompanyDefined,
        })
      );
    });

    it('should return the correctly mapped content item with Labor Origin not set for laborType not Trimble labor', () => {
      const contentItem = {
        catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
        catalogNumber: 'catalog-number-1',
        itemId: 'id-1',
        itemDescription: 'item-description-1',
        itemType: 'item-type-1',
        installationType: 'installation-type-1',
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
        laborHours: 10,
        laborQuantity: 100,
        manufacturerName: 'manufacturer-name-1',
        measureType: ItemMeasureType.Length,
        priceQuantity: 100,
        size: 'size-1',
        unitPrice: 1000,
        itemProps: { componentProp: 'value' },
      } as ContentItem;

      const extendedItem: ExtendedDiscoveryItem = {
        netPrice: 2000,
        discountMultiplier: 2,
        customLabor: 60,
        customLaborManuallyChanged: true,
        netPriceManuallyChanged: true,
        laborValues: {},
      } as ExtendedDiscoveryItem;

      const laborUnit = LaborUnits.MCAALabor;

      const result = service.configureContentItem(contentItem, extendedItem, laborUnit);

      expect(result).toEqual(
        expect.objectContaining({
          catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
          catalogNumber: 'catalog-number-1',
          itemDescription: 'item-description-1',
          itemId: 'id-1',
          itemType: 'item-type-1',
          installationType: 'installation-type-1',
          material: 'material-1',
          color: 'color-1',
          finish: 'finish-1',
          laborHours: 10,
          manufacturerName: 'manufacturer-name-1',
          measureType: ItemMeasureType.Length,
          priceQuantity: 100,
          laborQuantity: 100,
          size: 'size-1',
          unitPrice: 1000,
          netPrice: 2000,
          itemProps: { componentProp: 'value' },
          discountMultiplier: 2,
          priceOrigin: PriceOrigin.CompanyDefined,
          laborType: LaborUnits.MCAALabor,
          laborOrigin: null,
          discountOrigin: null,
        })
      );
    });

    it('should return the correctly mapped content item with Discount Origin', () => {
      const contentItem = {
        catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
        catalogNumber: 'catalog-number-1',
        itemId: 'id-1',
        itemDescription: 'item-description-1',
        itemType: 'item-type-1',
        installationType: 'installation-type-1',
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
        laborHours: 10,
        laborQuantity: 100,
        manufacturerName: 'manufacturer-name-1',
        measureType: ItemMeasureType.Length,
        priceQuantity: 100,
        size: 'size-1',
        unitPrice: 1000,
        itemProps: { componentProp: 'value' },
      } as ContentItem;

      const extendedItem: ExtendedDiscoveryItem = {
        netPrice: 2000,
        discountMultiplier: 2,
        customLabor: 10,
        customLaborManuallyChanged: false,
        netPriceManuallyChanged: false,
        discountMultiplierManuallyChanged: true,
      } as ExtendedDiscoveryItem;

      const laborUnit = LaborUnits.TrimbleLabor;

      const result = service.configureContentItem(contentItem, extendedItem, laborUnit);

      expect(result).toEqual(
        expect.objectContaining({
          catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
          catalogNumber: 'catalog-number-1',
          itemDescription: 'item-description-1',
          itemId: 'id-1',
          itemType: 'item-type-1',
          installationType: 'installation-type-1',
          material: 'material-1',
          color: 'color-1',
          finish: 'finish-1',
          laborHours: 10,
          manufacturerName: 'manufacturer-name-1',
          measureType: ItemMeasureType.Length,
          priceQuantity: 100,
          laborQuantity: 100,
          size: 'size-1',
          unitPrice: 1000,
          netPrice: 2000,
          itemProps: { componentProp: 'value' },
          discountMultiplier: 2,
          priceOrigin: null,
          laborType: LaborUnits.TrimbleLabor,
          laborOrigin: null,
          discountOrigin: DiscountOrigin.CompanyDefined,
        })
      );
    });

    it('should return the correctly mapped content item with Price Origin', () => {
      const contentItem = {
        catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
        catalogNumber: 'catalog-number-1',
        itemId: 'id-1',
        itemDescription: 'item-description-1',
        itemType: 'item-type-1',
        installationType: 'installation-type-1',
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
        laborHours: 10,
        laborQuantity: 100,
        manufacturerName: 'manufacturer-name-1',
        measureType: ItemMeasureType.Length,
        priceQuantity: 100,
        size: 'size-1',
        unitPrice: 1000,
        itemProps: { componentProp: 'value' },
      } as ContentItem;

      const extendedItem: ExtendedDiscoveryItem = {
        netPrice: 2000,
        discountMultiplier: 2,
        customLabor: 10,
        customLaborManuallyChanged: false,
        netPriceManuallyChanged: true,
        discountMultiplierManuallyChanged: false,
      } as ExtendedDiscoveryItem;

      const laborUnit = LaborUnits.TrimbleLabor;

      const result = service.configureContentItem(contentItem, extendedItem, laborUnit);

      expect(result).toEqual(
        expect.objectContaining({
          catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
          catalogNumber: 'catalog-number-1',
          itemDescription: 'item-description-1',
          itemId: 'id-1',
          itemType: 'item-type-1',
          installationType: 'installation-type-1',
          material: 'material-1',
          color: 'color-1',
          finish: 'finish-1',
          laborHours: 10,
          manufacturerName: 'manufacturer-name-1',
          measureType: ItemMeasureType.Length,
          priceQuantity: 100,
          laborQuantity: 100,
          size: 'size-1',
          unitPrice: 1000,
          netPrice: 2000,
          itemProps: { componentProp: 'value' },
          discountMultiplier: 2,
          priceOrigin: PriceOrigin.CompanyDefined,
          laborType: LaborUnits.TrimbleLabor,
          laborOrigin: null,
          discountOrigin: null,
        })
      );
    });

    it('should add Custom Labor in laborValues if custom labor has been changed at company level', () => {
      const contentItem = {
        catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
        catalogNumber: 'catalog-number-1',
        itemId: 'id-1',
        itemDescription: 'item-description-1',
        itemType: 'item-type-1',
        installationType: 'installation-type-1',
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
        laborHours: 10,
        laborQuantity: 100,
        manufacturerName: 'manufacturer-name-1',
        measureType: ItemMeasureType.Length,
        priceQuantity: 100,
        size: 'size-1',
        unitPrice: 1000,
        itemProps: { componentProp: 'value' },
      } as ContentItem;

      const extendedItem: ExtendedDiscoveryItem = {
        netPrice: 1000,
        discountMultiplier: 1,
        customLabor: 60,
        laborValues: { [LaborUnits.TrimbleLabor]: 0 } as LaborValues,
        customLaborManuallyChanged: true,
      } as ExtendedDiscoveryItem;

      const laborUnit = LaborUnits.TrimbleLabor;

      const result = service.configureContentItem(contentItem, extendedItem, laborUnit);

      expect(result).toEqual(
        expect.objectContaining({
          catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
          catalogNumber: 'catalog-number-1',
          itemDescription: 'item-description-1',
          itemId: 'id-1',
          itemType: 'item-type-1',
          installationType: 'installation-type-1',
          material: 'material-1',
          color: 'color-1',
          finish: 'finish-1',
          laborHours: 60,
          laborValues: { [LaborUnits.TrimbleLabor]: 0, [LaborUnits.CustomLabor]: 60 } as LaborValues,
          manufacturerName: 'manufacturer-name-1',
          measureType: ItemMeasureType.Length,
          priceQuantity: 100,
          laborQuantity: 100,
          size: 'size-1',
          unitPrice: 1000,
          netPrice: 1000,
          itemProps: { componentProp: 'value' },
          discountMultiplier: 1,
          priceOrigin: null,
          laborType: LaborUnits.TrimbleLabor,
          laborOrigin: LaborOrigin.CompanyDefined,
        })
      );
    });

    it('should not add Custom Labor in laborValues if custom labor has not been changed at company level', () => {
      const contentItem = {
        catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
        catalogNumber: 'catalog-number-1',
        itemId: 'id-1',
        itemDescription: 'item-description-1',
        itemType: 'item-type-1',
        installationType: 'installation-type-1',
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
        laborHours: 10,
        laborQuantity: 100,
        manufacturerName: 'manufacturer-name-1',
        measureType: ItemMeasureType.Length,
        priceQuantity: 100,
        size: 'size-1',
        unitPrice: 1000,
        itemProps: { componentProp: 'value' },
      } as ContentItem;

      const extendedItem: ExtendedDiscoveryItem = {
        netPrice: 1000,
        discountMultiplier: 1,
        laborValues: { [LaborUnits.TrimbleLabor]: 0 } as LaborValues,
        customLaborManuallyChanged: false,
      } as ExtendedDiscoveryItem;

      const laborUnit = LaborUnits.TrimbleLabor;

      const result = service.configureContentItem(contentItem, extendedItem, laborUnit);

      expect(result).toEqual(
        expect.objectContaining({
          catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
          catalogNumber: 'catalog-number-1',
          itemDescription: 'item-description-1',
          itemId: 'id-1',
          itemType: 'item-type-1',
          installationType: 'installation-type-1',
          material: 'material-1',
          color: 'color-1',
          finish: 'finish-1',
          laborHours: 10,
          laborValues: { [LaborUnits.TrimbleLabor]: 0 } as LaborValues,
          manufacturerName: 'manufacturer-name-1',
          measureType: ItemMeasureType.Length,
          priceQuantity: 100,
          laborQuantity: 100,
          size: 'size-1',
          unitPrice: 1000,
          netPrice: 1000,
          itemProps: { componentProp: 'value' },
          discountMultiplier: 1,
          priceOrigin: null,
          laborType: LaborUnits.TrimbleLabor,
        })
      );
    });
  });

  describe('updateCustomPropertiesForAssemblyItem', () => {
    [
      { itemProps: { netPrice: 900 }, expectedPrice: 900, expectedLabor: 30 },
      { itemProps: { discountMultiplier: 1.2, customLabor: 35 }, expectedPrice: 1188, expectedLabor: 35 },
    ].forEach((extendedTestItem) => {
      it('should return the correctly mapped assembly item with custom labor and price from extendedAttributesItem', () => {
        const assemblyItem = {
          id: '1',
          itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
          size: '3/8-16 x 2-1/4"',
          price: 990,
          labor: 30,
          priceUnit: 2,
          sourceId: 'id-1',
          source: ItemSourceType.Topaz,
          laborUnit: 3,
          calculationBase: CalculationBaseType.Count,
          measureType: MeasureType.Count,
        } as AssemblyItemUi;

        const extendedItem: TrimbleContentListItem = {
          id: '1',
          listId: '1',
          itemProps: extendedTestItem.itemProps,
        } as TrimbleContentListItem;

        const result = service.updateCustomPropertiesForAssemblyItem(assemblyItem, extendedItem);

        expect(result).toEqual(
          expect.objectContaining({
            id: '1',
            itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
            size: '3/8-16 x 2-1/4"',
            price: extendedTestItem.expectedPrice,
            labor: extendedTestItem.expectedLabor,
            priceUnit: 2,
            sourceId: 'id-1',
            source: ItemSourceType.Topaz,
            laborUnit: 3,
            calculationBase: CalculationBaseType.Count,
            measureType: MeasureType.Count,
          })
        );
      });
    });

    [null, undefined].forEach((testPrice) => {
      it(`should return the mapped assembly item with price from input assemblyItem when price=${testPrice} and extended discount multiplier is set`, () => {
        const assemblyItem = {
          id: '1',
          itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
          size: '3/8-16 x 2-1/4"',
          price: testPrice,
          labor: 30,
          priceUnit: 2,
          sourceId: 'id-1',
          source: ItemSourceType.Topaz,
          laborUnit: 3,
          calculationBase: CalculationBaseType.Count,
          measureType: MeasureType.Count,
        } as AssemblyItemUi;

        const extendedItem: TrimbleContentListItem = {
          id: '1',
          listId: '1',
          itemProps: { discountMultiplier: 1.2, customLabor: 35 },
        } as TrimbleContentListItem;

        const result = service.updateCustomPropertiesForAssemblyItem(assemblyItem, extendedItem);

        expect(result).toEqual(
          expect.objectContaining({
            id: '1',
            itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
            size: '3/8-16 x 2-1/4"',
            price: testPrice,
            labor: 35,
            priceUnit: 2,
            sourceId: 'id-1',
            source: ItemSourceType.Topaz,
            laborUnit: 3,
            calculationBase: CalculationBaseType.Count,
            measureType: MeasureType.Count,
          })
        );
      });
    });
  });
});
