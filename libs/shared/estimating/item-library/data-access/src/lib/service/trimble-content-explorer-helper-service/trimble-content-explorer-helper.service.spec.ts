import { fakeAsync, TestBed, tick } from '@angular/core/testing';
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
    });
    trimbleContentExplorerFacade.extendedData$ = of([
      {
        id: '21757',
        itemProps: {
          discountMultiplier: 20,
          netPrice: 75,
          customLabor: 6,
        },
      },
      {
        id: '242756',
        itemProps: {
          discountMultiplier: 2,
          customLabor: 1,
        },
      },
    ] as TrimbleContentListItem[]);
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
          priceOrigin: null,
          discountOrigin: null,
          discountMultiplier: 1,
          laborOrigin: null,
          laborValues: {},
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
          laborValues: { 'NECA Normal': 33 },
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
          discountOrigin: null,
          discountMultiplier: 1.5,
          laborOrigin: LaborOrigin.CompanyDefined,
          laborValues: { 'NECA Normal': 33, 'Custom Labor': 6 },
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
          priceOrigin: null,
          discountOrigin: DiscountOrigin.CompanyDefined,
          discountMultiplier: 2,
          laborOrigin: null,
          laborValues: { 'NECA Normal': 33 },
        },
      ];

      const result = await service.updateContentItemsWithCustomProperties(contentItems, LaborUnits.TrimbleLabor);

      expect(result).toEqual(expectedContentItems);
    }));

    [
      LaborUnits.Labor2,
      LaborUnits.Labor3,
      LaborUnits.MCAALabor,
      LaborUnits.NECANormal,
      LaborUnits.NECADifficult,
      LaborUnits.NECAVeryDifficult,
      LaborUnits.UKLabour,
      LaborUnits.CustomLabor,
    ].forEach((testLaborUnit) => {
      it(`should return contentItems updated correctly with custom properties: without customLabor when laborUnit=${testLaborUnit}`, fakeAsync(async () => {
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
              customLabor: 6,
            },
            sourceIdentifier: '548730',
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
            laborHours: 30,
            laborType: testLaborUnit,
            netPrice: 75,
            priceOrigin: PriceOrigin.CompanyDefined,
            discountOrigin: null,
            discountMultiplier: 1.5,
            laborOrigin: null,
            laborValues: { 'NECA Normal': 33, 'Custom Labor': 6 },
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
            priceOrigin: null,
            discountOrigin: DiscountOrigin.CompanyDefined,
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
            discountOrigin: null,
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
            priceOrigin: null,
            discountOrigin: null,
            discountMultiplier: 1,
            laborOrigin: null,
            laborValues: { 'NECA Normal': 33 },
          },
        ];

        const result = await service.updateContentItemsWithCustomProperties(contentItems, LaborUnits.TrimbleLabor);

        expect(result).toEqual(expectedContentItems);
      }));
    });
  });
});
