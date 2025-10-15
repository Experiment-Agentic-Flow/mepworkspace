import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import {
  ExtendedDiscoveryItem,
  TrimbleContentListItem,
  TrimbleContentProps,
} from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { TrimbleContentExplorerFacade } from '../../+state/trimble-content-explorer/trimble-content-explorer.facade';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TrimbleContentExplorerHelperService } from './trimble-content-explorer-helper.service';

describe('TrimbleContentExplorerHelperService', () => {
  let service: TrimbleContentExplorerHelperService;
  let trimbleContentExplorerFacade: TrimbleContentExplorerFacade;

  const discoveryItem: DiscoveryItem = {
    id: '548730',
    itemDescription: 'testItem',
    laborHours: 30,
    unitPrice: 50,
  } as DiscoveryItem;

  beforeEach(() => {
    trimbleContentExplorerFacade = MockService(TrimbleContentExplorerFacade, {
      getExtendedData: () => EMPTY,
      extendedDataLoadedSuccessfully$: of(true),
      extendedData$: of([]),
    });

    TestBed.configureTestingModule({
      providers: [
        TrimbleContentExplorerHelperService,
        { provide: TrimbleContentExplorerFacade, useValue: trimbleContentExplorerFacade },
      ],
    });
    service = TestBed.inject(TrimbleContentExplorerHelperService);
  });

  it('should be created', () => {
    const subject = TestBed.inject(TrimbleContentExplorerHelperService);
    expect(subject).toBeTruthy();
  });

  describe('updateContentItemsWithCustomProperties', () => {
    it('should return Promise with same list of contentItems when custom properties are not found', fakeAsync(async () => {
      const contentItems: ContentItem[] = [
        {
          itemId: '1111111',
          itemDescription: 'testItem',
          quantity: 1,
          unitPrice: 50,
          laborHours: 30,
          laborType: LaborUnits.TrimbleLabor,
          laborValues: {},
          catalogNumber: '123',
          manufacturerName: 'testManufacturer',
          measureType: ItemMeasureType.Count,
          size: '1',
          priceQuantity: 1,
          laborQuantity: 1,
          catalog: '123',
        },
      ];

      const expectedContentItems: ContentItem[] = [
        {
          itemId: '1111111',
          itemDescription: 'testItem',
          quantity: 1,
          unitPrice: 50,
          catalogNumber: '123',
          manufacturerName: 'testManufacturer',
          measureType: ItemMeasureType.Count,
          size: '1',
          priceQuantity: 1,
          laborQuantity: 1,
          catalog: '123',
          laborHours: 30,
          laborType: LaborUnits.TrimbleLabor,
          netPrice: 50,
          priceOrigin: PriceOrigin.None,
          discountMultiplier: 1,
          laborOrigin: null,
          laborValues: {},
        },
      ];
      const result = await service.updateContentItemsWithCustomProperties(contentItems, LaborUnits.TrimbleLabor);

      expect(result).toEqual(expectedContentItems);
    }));

    it('should return priceOrigin as Quoted when list of contentItems are Quoted Items', fakeAsync(async () => {
      const contentItems: ContentItem[] = [
        {
          itemId: '1111111',
          itemDescription: 'testItem',
          quantity: 1,
          unitPrice: 50,
          laborHours: 30,
          laborType: LaborUnits.TrimbleLabor,
          laborValues: {},
          catalogNumber: '123',
          manufacturerName: 'testManufacturer',
          measureType: ItemMeasureType.Count,
          size: '1',
          priceQuantity: 1,
          laborQuantity: 1,
          catalog: '123',
          itemProps: {
            isQuotedItem: true,
          },
        },
      ];

      const expectedContentItems: ContentItem[] = [
        {
          itemId: '1111111',
          itemDescription: 'testItem',
          quantity: 1,
          unitPrice: 50,
          catalogNumber: '123',
          manufacturerName: 'testManufacturer',
          measureType: ItemMeasureType.Count,
          size: '1',
          priceQuantity: 1,
          laborQuantity: 1,
          catalog: '123',
          laborHours: 30,
          laborType: LaborUnits.TrimbleLabor,
          netPrice: 50,
          priceOrigin: PriceOrigin.Quoted,
          discountMultiplier: 1,
          laborOrigin: null,
          laborValues: {},
          itemProps: {
            isQuotedItem: true,
          },
        },
      ];
      const result = await service.updateContentItemsWithCustomProperties(contentItems, LaborUnits.TrimbleLabor);

      expect(result).toEqual(expectedContentItems);
    }));

    it('should return contentItems updated with custom properties', fakeAsync(async () => {
      const contentItems: ContentItem[] = [
        {
          itemId: '548730',
          itemDescription: 'testItem',
          quantity: 1,
          unitPrice: 50,
          laborHours: 30,
          laborType: LaborUnits.TrimbleLabor,
          laborValues: { 'NECA Normal': 3, 'Labor 2': 7.5, 'Labor 3': 9 },
          catalogNumber: '123',
          manufacturerName: 'testManufacturer',
          measureType: ItemMeasureType.Count,
          size: '1',
          priceQuantity: 1,
          laborQuantity: 1,
          catalog: '123',
        },
        {
          itemId: '531467',
          itemDescription: 'discount multiplier update',
          quantity: 1,
          unitPrice: 50,
          laborHours: 30,
          laborType: LaborUnits.TrimbleLabor,
          laborValues: { 'NECA Normal': 33 },
          catalogNumber: '123',
          manufacturerName: 'testManufacturer',
          measureType: ItemMeasureType.Count,
          size: '1',
          priceQuantity: 1,
          laborQuantity: 1,
          catalog: '123',
        },
      ];
      trimbleContentExplorerFacade.extendedData$ = of([
        {
          id: '21757',
          itemProps: {
            netPrice: 75,
            customLabor: 6,
          },
          sourceIdentifier: '548730',
        },
        {
          id: '242756',
          itemProps: {
            discountMultiplier: 2,
          },
          sourceIdentifier: '531467',
        },
      ] as TrimbleContentListItem[]);
      const expectedContentItems: ContentItem[] = [
        {
          itemId: '548730',
          itemDescription: 'testItem',
          quantity: 1,
          unitPrice: 50,
          catalogNumber: '123',
          manufacturerName: 'testManufacturer',
          measureType: ItemMeasureType.Count,
          size: '1',
          priceQuantity: 1,
          laborQuantity: 1,
          catalog: '123',
          laborHours: 6,
          laborType: LaborUnits.TrimbleLabor,
          netPrice: 75,
          priceOrigin: PriceOrigin.CompanyDefined,
          discountMultiplier: 1.5,
          laborOrigin: LaborOrigin.CompanyDefined,
          laborValues: { 'NECA Normal': 3, 'Custom Labor': 6, 'Labor 2': 7.5, 'Labor 3': 9 },
        },
        {
          itemId: '531467',
          itemDescription: 'discount multiplier update',
          quantity: 1,
          unitPrice: 50,
          catalogNumber: '123',
          manufacturerName: 'testManufacturer',
          measureType: ItemMeasureType.Count,
          size: '1',
          priceQuantity: 1,
          laborQuantity: 1,
          catalog: '123',
          laborHours: 30,
          laborType: LaborUnits.TrimbleLabor,
          netPrice: 100,
          priceOrigin: PriceOrigin.CompanyDiscounted,
          discountMultiplier: 2,
          laborOrigin: null,
          laborValues: { 'NECA Normal': 33 },
        },
      ];

      const result = await service.updateContentItemsWithCustomProperties(contentItems, LaborUnits.TrimbleLabor);

      expect(result).toEqual(expectedContentItems);
    }));

    [
      LaborUnits.MCAALabor,
      LaborUnits.NECANormal,
      LaborUnits.NECADifficult,
      LaborUnits.NECAVeryDifficult,
      LaborUnits.UKLabour,
      LaborUnits.CustomLabor,
      LaborUnits.Labor2,
      LaborUnits.Labor3,
    ].forEach((testLaborUnit) => {
      it(`should return contentItems updated correctly with custom properties and calculate labor2 and labor3 base on customLabor: when laborUnit=${testLaborUnit} and customLaborManuallyChanged is true`, fakeAsync(async () => {
        const contentItems: ContentItem[] = [
          {
            itemId: '548730',
            itemDescription: 'testItem',
            quantity: 1,
            unitPrice: 50,
            laborHours: 30,
            laborType: LaborUnits.TrimbleLabor,
            laborValues: { 'NECA Normal': 33 },
            catalogNumber: '123',
            manufacturerName: 'testManufacturer',
            measureType: ItemMeasureType.Count,
            size: '1',
            priceQuantity: 1,
            laborQuantity: 1,
            catalog: '123',
          },
        ];
        const customLabor = 6;
        trimbleContentExplorerFacade.extendedData$ = of([
          {
            id: '21757',
            itemProps: {
              netPrice: 75,
              customLabor: customLabor,
            },
            sourceIdentifier: '548730',
          },
        ] as TrimbleContentListItem[]);

        const laborValues = {
          'NECA Normal': 33,
          'Custom Labor': 6,
          'Labor 2': customLabor * 1.25,
          'Labor 3': customLabor * 1.5,
        };
        let laborHours = testLaborUnit === LaborUnits.Labor2 ? customLabor * 1.25 : 30;
        laborHours = testLaborUnit === LaborUnits.Labor3 ? customLabor * 1.5 : laborHours;
        const laborOrigin =
          testLaborUnit === LaborUnits.TrimbleLabor ||
          testLaborUnit === LaborUnits.Labor2 ||
          testLaborUnit === LaborUnits.Labor3
            ? LaborOrigin.CompanyDefined
            : null;
        const expectedContentItems: ContentItem[] = [
          {
            itemId: '548730',
            itemDescription: 'testItem',
            quantity: 1,
            unitPrice: 50,
            catalogNumber: '123',
            manufacturerName: 'testManufacturer',
            measureType: ItemMeasureType.Count,
            size: '1',
            priceQuantity: 1,
            laborQuantity: 1,
            catalog: '123',
            laborHours: laborHours,
            laborType: testLaborUnit,
            netPrice: 75,
            priceOrigin: PriceOrigin.CompanyDefined,
            discountMultiplier: 1.5,
            laborOrigin: laborOrigin,
            laborValues: laborValues,
          },
        ];

        const result = await service.updateContentItemsWithCustomProperties(contentItems, testLaborUnit);

        expect(result).toEqual(expectedContentItems);
      }));
    });

    [
      LaborUnits.MCAALabor,
      LaborUnits.NECANormal,
      LaborUnits.NECADifficult,
      LaborUnits.NECAVeryDifficult,
      LaborUnits.UKLabour,
      LaborUnits.CustomLabor,
      LaborUnits.Labor2,
      LaborUnits.Labor3,
    ].forEach((testLaborUnit) => {
      it(`should return contentItems updated correctly with custom properties and not calculate labor2 and labor3 base on customLabor: when laborUnit=${testLaborUnit} and customLaborManuallyChanged is false`, fakeAsync(async () => {
        const contentItems: ContentItem[] = [
          {
            itemId: '548730',
            itemDescription: 'testItem',
            quantity: 1,
            unitPrice: 50,
            laborHours: 30,
            laborType: LaborUnits.TrimbleLabor,
            laborValues: { 'NECA Normal': 33 },
            catalogNumber: '123',
            manufacturerName: 'testManufacturer',
            measureType: ItemMeasureType.Count,
            size: '1',
            priceQuantity: 1,
            laborQuantity: 1,
            catalog: '123',
          },
        ];
        trimbleContentExplorerFacade.extendedData$ = of([
          {
            id: '21757',
            itemProps: {
              netPrice: 75,
            },
            sourceIdentifier: '548730',
          },
        ] as TrimbleContentListItem[]);

        const laborValues = {
          'NECA Normal': 33,
        };

        const expectedContentItems: ContentItem[] = [
          {
            itemId: '548730',
            itemDescription: 'testItem',
            quantity: 1,
            unitPrice: 50,
            catalogNumber: '123',
            manufacturerName: 'testManufacturer',
            measureType: ItemMeasureType.Count,
            size: '1',
            priceQuantity: 1,
            laborQuantity: 1,
            catalog: '123',
            laborHours: 30,
            laborType: testLaborUnit,
            netPrice: 75,
            priceOrigin: PriceOrigin.CompanyDefined,
            discountMultiplier: 1.5,
            laborOrigin: null,
            laborValues: laborValues,
          },
        ];

        const result = await service.updateContentItemsWithCustomProperties(contentItems, testLaborUnit);

        expect(result).toEqual(expectedContentItems);
      }));
    });

    [null, undefined].forEach((testValue) => {
      it('should return contentItem updated for custom discountMultiplier property for item having no topaz laborHour and no unitPrice set', fakeAsync(async () => {
        const contentItems: ContentItem[] = [
          {
            itemId: '548730',
            itemDescription: 'testItem',
            quantity: 1,
            unitPrice: testValue,
            laborHours: testValue,
            laborType: LaborUnits.TrimbleLabor,
            laborValues: { 'NECA Normal': 33 },
            catalogNumber: '123',
            manufacturerName: 'testManufacturer',
            measureType: ItemMeasureType.Count,
            size: '1',
            priceQuantity: 1,
            laborQuantity: 1,
            catalog: '123',
          },
        ];
        trimbleContentExplorerFacade.extendedData$ = of([
          {
            id: '21757',
            itemProps: {
              discountMultiplier: 2,
            },
            sourceIdentifier: '548730',
          },
        ] as TrimbleContentListItem[]);
        const expectedContentItems: ContentItem[] = [
          {
            itemId: '548730',
            itemDescription: 'testItem',
            quantity: 1,
            unitPrice: testValue,
            catalogNumber: '123',
            manufacturerName: 'testManufacturer',
            measureType: ItemMeasureType.Count,
            size: '1',
            priceQuantity: 1,
            laborQuantity: 1,
            catalog: '123',
            laborHours: testValue,
            laborType: LaborUnits.TrimbleLabor,
            netPrice: testValue,
            priceOrigin: PriceOrigin.CompanyDiscounted,
            discountMultiplier: 2,
            laborOrigin: null,
            laborValues: { 'NECA Normal': 33 },
          },
        ];

        const result = await service.updateContentItemsWithCustomProperties(contentItems, LaborUnits.TrimbleLabor);

        expect(result).toEqual(expectedContentItems);
      }));
    });

    [null, undefined].forEach((testValue) => {
      it('should return contentItem updated for custom netPrice property for item having no topaz unitPrice set', fakeAsync(async () => {
        const contentItems: ContentItem[] = [
          {
            itemId: '548730',
            itemDescription: 'testItem',
            quantity: 1,
            unitPrice: testValue,
            laborHours: 23,
            laborType: LaborUnits.TrimbleLabor,
            laborValues: { 'NECA Normal': 33 },
            catalogNumber: '123',
            manufacturerName: 'testManufacturer',
            measureType: ItemMeasureType.Count,
            size: '1',
            priceQuantity: 1,
            laborQuantity: 1,
            catalog: '123',
          },
        ];
        trimbleContentExplorerFacade.extendedData$ = of([
          {
            id: '21757',
            itemProps: {
              netPrice: 200,
            },
            sourceIdentifier: '548730',
          },
        ] as TrimbleContentListItem[]);
        const expectedContentItems: ContentItem[] = [
          {
            itemId: '548730',
            itemDescription: 'testItem',
            quantity: 1,
            unitPrice: testValue,
            catalogNumber: '123',
            manufacturerName: 'testManufacturer',
            measureType: ItemMeasureType.Count,
            size: '1',
            priceQuantity: 1,
            laborQuantity: 1,
            catalog: '123',
            laborHours: 23,
            laborType: LaborUnits.TrimbleLabor,
            netPrice: 200,
            priceOrigin: PriceOrigin.CompanyDefined,
            discountMultiplier: 1,
            laborOrigin: null,
            laborValues: { 'NECA Normal': 33 },
          },
        ];

        const result = await service.updateContentItemsWithCustomProperties(contentItems, LaborUnits.TrimbleLabor);

        expect(result).toEqual(expectedContentItems);
      }));
    });

    [null, undefined].forEach((testValue) => {
      it('should return same list of contentItems when custom properties are not found for items having no topaz laborHour and no unitPrice set', fakeAsync(async () => {
        const contentItems: ContentItem[] = [
          {
            itemId: '548730',
            itemDescription: 'testItem',
            quantity: 1,
            unitPrice: testValue,
            laborHours: testValue,
            laborType: LaborUnits.TrimbleLabor,
            laborValues: { 'NECA Normal': 33 },
            catalogNumber: '123',
            manufacturerName: 'testManufacturer',
            measureType: ItemMeasureType.Count,
            size: '1',
            priceQuantity: 1,
            laborQuantity: 1,
            catalog: '123',
          },
        ];
        const expectedContentItems: ContentItem[] = [
          {
            itemId: '548730',
            itemDescription: 'testItem',
            quantity: 1,
            unitPrice: testValue,
            catalogNumber: '123',
            manufacturerName: 'testManufacturer',
            measureType: ItemMeasureType.Count,
            size: '1',
            priceQuantity: 1,
            laborQuantity: 1,
            catalog: '123',
            laborHours: testValue,
            laborType: LaborUnits.TrimbleLabor,
            netPrice: testValue,
            priceOrigin: PriceOrigin.None,
            discountMultiplier: 1,
            laborOrigin: null,
            laborValues: { 'NECA Normal': 33 },
          },
        ];

        const result = await service.updateContentItemsWithCustomProperties(contentItems, LaborUnits.TrimbleLabor);

        expect(result).toEqual(expectedContentItems);
      }));
    });

    it("should reject the Promise if extended data didn't load successfully", fakeAsync(async () => {
      const contentItems: ContentItem[] = [
        {
          itemId: '548730',
          itemDescription: 'testItem',
          quantity: 1,
          unitPrice: 50,
          laborHours: 23,
          laborType: LaborUnits.TrimbleLabor,
          laborValues: { 'NECA Normal': 33 },
          catalogNumber: '123',
          manufacturerName: 'testManufacturer',
          measureType: ItemMeasureType.Count,
          size: '1',
          priceQuantity: 1,
          laborQuantity: 1,
          catalog: '123',
        },
      ];
      trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$ = of(false);

      trimbleContentExplorerFacade.extendedData$ = of([]);

      await expect(
        service.updateContentItemsWithCustomProperties(contentItems, LaborUnits.TrimbleLabor)
      ).rejects.toEqual(undefined);
    }));
  });

  describe('updateDiscoveryItemsWithCustomProperties', () => {
    it('should update unitPrice from the netPrice of the extendedDiscoveryItem', fakeAsync(() => {
      const trimbleContentListItem: TrimbleContentListItem = {
        id: '87269',
        listId: '5423972',
        itemProps: {
          netPrice: 90,
        } as TrimbleContentProps,
        sourceIdentifier: '548730',
      } as TrimbleContentListItem;

      const extendedDiscoveryItem: ExtendedDiscoveryItem = {
        id: '548730',
        itemDescription: 'testItem',
        laborHours: 30,
        unitPrice: 90,
        discountMultiplier: 1.8,
        netPrice: 90,
        customLabor: 30,
        extendedDataId: '87269',
        customLaborManuallyChanged: false,
        netPriceManuallyChanged: true,
        discountMultiplierManuallyChanged: false,
      } as ExtendedDiscoveryItem;
      trimbleContentExplorerFacade.extendedData$ = of([trimbleContentListItem]);
      trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$ = of(true);

      let result;
      service
        .updateDiscoveryItemsWithCustomProperties([discoveryItem], LaborUnits.TrimbleLabor)
        .then((res) => (result = res));
      tick(100);

      expect(result).toEqual([extendedDiscoveryItem]);
    }));

    it('should update laborHours from customLabor of the extendedDiscoveryItem if laborUnit is LaborUnits.TrimbleLabor', fakeAsync(() => {
      discoveryItem.laborValues = {};
      const trimbleContentListItem: TrimbleContentListItem = {
        id: '87269',
        listId: '5423972',
        itemProps: {
          netPrice: 90,
          customLabor: 10,
        } as TrimbleContentProps,
        sourceIdentifier: '548730',
      } as TrimbleContentListItem;

      const extendedDiscoveryItem = {
        id: '548730',
        itemDescription: 'testItem',
        laborHours: 10,
        unitPrice: 90,
        discountMultiplier: 1.8,
        netPrice: 90,
        customLabor: 10,
        extendedDataId: '87269',
        customLaborManuallyChanged: true,
        netPriceManuallyChanged: true,
        discountMultiplierManuallyChanged: false,
        laborValues: { 'Labor 2': 10 * 1.25, 'Labor 3': 10 * 1.5, 'Custom Labor': 10 },
      };
      trimbleContentExplorerFacade.extendedData$ = of([trimbleContentListItem]);
      trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$ = of(true);

      let result;
      service
        .updateDiscoveryItemsWithCustomProperties([discoveryItem], LaborUnits.TrimbleLabor)
        .then((res) => (result = res));
      tick(100);

      expect(result).toEqual([extendedDiscoveryItem]);
    }));

    it('should update laborHours from customLabor * 1.25 if laborUnit is LaborUnits.Labor2', fakeAsync(() => {
      const trimbleContentListItem: TrimbleContentListItem = {
        id: '87269',
        listId: '5423972',
        itemProps: {
          netPrice: 90,
          customLabor: 10,
        } as TrimbleContentProps,
        sourceIdentifier: '548730',
      } as TrimbleContentListItem;

      const extendedDiscoveryItem = {
        id: '548730',
        itemDescription: 'testItem',
        laborHours: 12.5,
        unitPrice: 90,
        discountMultiplier: 1.8,
        netPrice: 90,
        customLabor: 10,
        extendedDataId: '87269',
        customLaborManuallyChanged: true,
        netPriceManuallyChanged: true,
        discountMultiplierManuallyChanged: false,
        laborValues: { 'Labor 2': 10 * 1.25, 'Labor 3': 10 * 1.5, 'Custom Labor': 10 },
      };
      trimbleContentExplorerFacade.extendedData$ = of([trimbleContentListItem]);
      trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$ = of(true);
      discoveryItem.laborValues = {};
      let result;
      service
        .updateDiscoveryItemsWithCustomProperties([discoveryItem], LaborUnits.Labor2)
        .then((res) => (result = res));
      tick(100);

      expect(result).toEqual([extendedDiscoveryItem]);
    }));

    it('should update laborHours from customLabor * 1.5 if laborUnit is LaborUnits.Labor3', fakeAsync(() => {
      const trimbleContentListItem: TrimbleContentListItem = {
        id: '87269',
        listId: '5423972',
        itemProps: {
          netPrice: 90,
          customLabor: 10,
        } as TrimbleContentProps,
        sourceIdentifier: '548730',
      } as TrimbleContentListItem;

      const extendedDiscoveryItem = {
        id: '548730',
        itemDescription: 'testItem',
        laborHours: 15,
        unitPrice: 90,
        discountMultiplier: 1.8,
        netPrice: 90,
        customLabor: 10,
        extendedDataId: '87269',
        customLaborManuallyChanged: true,
        netPriceManuallyChanged: true,
        discountMultiplierManuallyChanged: false,
        laborValues: { 'Custom Labor': 10, 'Labor 2': 10 * 1.25, 'Labor 3': 10 * 1.5 },
      };
      trimbleContentExplorerFacade.extendedData$ = of([trimbleContentListItem]);
      trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$ = of(true);

      let result;
      discoveryItem.laborValues = {};
      service
        .updateDiscoveryItemsWithCustomProperties([discoveryItem], LaborUnits.Labor3)
        .then((res) => (result = res));
      tick(100);

      expect(result).toEqual([extendedDiscoveryItem]);
    }));

    it('should not update laborHours from customLabor of the extendedDiscoveryItem if laborUnit is different than LaborUnits.Labor2 and LaborUnits.Labor3', fakeAsync(() => {
      const trimbleContentListItem: TrimbleContentListItem = {
        id: '87269',
        listId: '5423972',
        itemProps: {
          netPrice: 90,
          customLabor: 10,
        } as TrimbleContentProps,
        sourceIdentifier: '548730',
      } as TrimbleContentListItem;

      const extendedDiscoveryItem = {
        id: '548730',
        itemDescription: 'testItem',
        laborHours: 30,
        unitPrice: 90,
        discountMultiplier: 1.8,
        netPrice: 90,
        customLabor: 10,
        extendedDataId: '87269',
        customLaborManuallyChanged: true,
        netPriceManuallyChanged: true,
        discountMultiplierManuallyChanged: false,
        laborValues: { 'Labor 2': 10 * 1.25, 'Labor 3': 10 * 1.5, 'Custom Labor': 10 },
      };
      trimbleContentExplorerFacade.extendedData$ = of([trimbleContentListItem]);
      trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$ = of(true);

      let result;
      service
        .updateDiscoveryItemsWithCustomProperties([discoveryItem], LaborUnits.NECANormal)
        .then((res) => (result = res));
      tick(100);

      expect(result).toEqual([extendedDiscoveryItem]);
    }));
  });

  describe('extendDiscoveryItemsWithCustomProperties', () => {
    it('should return ExtendedDiscoveryItem with default values if no extended data exist and needRefreshData is false', fakeAsync(() => {
      const extendedDiscoveryItem = {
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
        laborValues: { 'Labor 2': 10 * 1.25, 'Labor 3': 10 * 1.5, 'Custom Labor': 10 },
      };
      trimbleContentExplorerFacade.extendedData$ = of([]);

      let result;
      service.extendDiscoveryItemsWithCustomProperties([discoveryItem], false).then((res) => (result = res));
      tick(100);

      expect(result).toEqual([extendedDiscoveryItem]);
    }));

    it('should return ExtendedDiscoveryItem with default values if no extended data exist and needRefreshData is true', fakeAsync(() => {
      const extendedDiscoveryItem = {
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
        laborValues: { 'Labor 2': 10 * 1.25, 'Labor 3': 10 * 1.5, 'Custom Labor': 10 },
      };
      trimbleContentExplorerFacade.extendedData$ = of([]);
      jest.spyOn(trimbleContentExplorerFacade, 'getExtendedData').mockImplementation(() => EMPTY);

      let result;
      service.extendDiscoveryItemsWithCustomProperties([discoveryItem], true).then((res) => (result = res));
      tick(100);

      expect(result).toEqual([extendedDiscoveryItem]);
      expect(trimbleContentExplorerFacade.getExtendedData).toHaveBeenCalledWith(['548730']);
    }));

    it('should throw an error if extended data has not been successfully loaded', () => {
      trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$ = of(false);

      expect(service.extendDiscoveryItemsWithCustomProperties([discoveryItem], false)).rejects.toThrowError(
        'Unable to load extended data'
      );
    });

    [null, undefined].forEach((laborHours) => {
      it(`should return ExtendedDiscoveryItem with laborHours=${laborHours} when topaz values cannot be converted to number and no extended data exists`, fakeAsync(() => {
        const discoveryItem: DiscoveryItem = {
          id: '548730',
          itemDescription: 'testItem',
          laborHours: laborHours,
          unitPrice: 12,
        } as DiscoveryItem;

        const extendedDiscoveryItem = {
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
        };

        let result;
        service.extendDiscoveryItemsWithCustomProperties([discoveryItem], false).then((res) => (result = res));
        tick(100);

        expect(result).toEqual([extendedDiscoveryItem]);
      }));
    });

    it('should return Extended discovery item with updated labour values if extended labour data exists', fakeAsync(() => {
      const trimbleContentListItem: TrimbleContentListItem = {
        id: '87269',
        listId: '5423972',
        itemProps: {
          customLabor: 90,
        } as TrimbleContentProps,
        sourceIdentifier: '548730',
      } as TrimbleContentListItem;

      const extendedDiscoveryItem = {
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
        laborValues: { 'Labor 2': 10 * 1.25, 'Labor 3': 10 * 1.5, 'Custom Labor': 10 },
      };
      trimbleContentExplorerFacade.extendedData$ = of([trimbleContentListItem]);
      trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$ = of(true);

      let result;
      service.extendDiscoveryItemsWithCustomProperties([discoveryItem], false).then((res) => (result = res));
      tick(100);

      expect(result).toEqual([extendedDiscoveryItem]);
    }));

    describe('netPrice', () => {
      it('should return extendedDiscoveryItem with updated netPrice values and calculate discountMultiplier if extended netPrice data exists', fakeAsync(() => {
        const trimbleContentListItem: TrimbleContentListItem = {
          id: '87269',
          listId: '5423972',
          itemProps: {
            netPrice: 90,
          } as TrimbleContentProps,
          sourceIdentifier: '548730',
        } as TrimbleContentListItem;

        const extendedDiscoveryItem = {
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
          laborValues: { 'Labor 2': 10 * 1.25, 'Labor 3': 10 * 1.5, 'Custom Labor': 10 },
        };
        trimbleContentExplorerFacade.extendedData$ = of([trimbleContentListItem]);
        trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$ = of(true);

        let result;
        service.extendDiscoveryItemsWithCustomProperties([discoveryItem], false).then((res) => (result = res));
        tick(100);

        expect(result).toEqual([extendedDiscoveryItem]);
      }));

      it('should return extendedDiscoveryItem with updated netPrice values and set discountMultiplier to default value if unit price is not set', fakeAsync(() => {
        const discoveryItem: DiscoveryItem = {
          id: '548730',
          itemDescription: 'testItem',
          laborHours: 30,
          unitPrice: null,
          laborValues: {},
        } as DiscoveryItem;

        const trimbleContentListItem: TrimbleContentListItem = {
          id: '87269',
          listId: '5423972',
          itemProps: {
            netPrice: 90,
          } as TrimbleContentProps,

          sourceIdentifier: '548730',
        } as TrimbleContentListItem;

        const extendedDiscoveryItem = {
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
          laborValues: {},
        };
        trimbleContentExplorerFacade.extendedData$ = of([trimbleContentListItem]);
        trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$ = of(true);

        let result;
        service.extendDiscoveryItemsWithCustomProperties([discoveryItem], false).then((res) => (result = res));
        tick(100);

        expect(result).toEqual([extendedDiscoveryItem]);
      }));
    });

    describe('discountMultiplier', () => {
      it('should return extendedDiscoveryItem with updated discountMultiplier values and calculate netPrice if extended discountMultiplier data exists', fakeAsync(() => {
        const trimbleContentListItem: TrimbleContentListItem = {
          id: '87269',
          listId: '5423972',
          itemProps: {
            discountMultiplier: 20,
          } as TrimbleContentProps,
          sourceIdentifier: '548730',
        } as TrimbleContentListItem;

        const extendedDiscoveryItem = {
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
          laborValues: { 'Labor 2': 10 * 1.25, 'Labor 3': 10 * 1.5, 'Custom Labor': 10 },
        };
        trimbleContentExplorerFacade.extendedData$ = of([trimbleContentListItem]);
        trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$ = of(true);

        let result;
        service.extendDiscoveryItemsWithCustomProperties([discoveryItem], false).then((res) => (result = res));
        tick(100);

        expect(result).toEqual([extendedDiscoveryItem]);
      }));

      it('should return extendedDiscoveryItem with updated discountMultiplier values and set netPrice to default value if unitPrice is not set', fakeAsync(() => {
        const discoveryItem: DiscoveryItem = {
          id: '548730',
          itemDescription: 'testItem',
          laborHours: 30,
          unitPrice: null,
          laborValues: {},
        } as DiscoveryItem;

        const trimbleContentListItem: TrimbleContentListItem = {
          id: '87269',
          listId: '5423972',
          itemProps: {
            discountMultiplier: 20,
          } as TrimbleContentProps,
          sourceIdentifier: '548730',
        } as TrimbleContentListItem;

        const extendedDiscoveryItem = {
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
          laborValues: {},
        };
        trimbleContentExplorerFacade.extendedData$ = of([trimbleContentListItem]);
        trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$ = of(true);

        let result;
        service.extendDiscoveryItemsWithCustomProperties([discoveryItem], false).then((res) => (result = res));
        tick(100);

        expect(result).toEqual([extendedDiscoveryItem]);
      }));
    });
  });
});
