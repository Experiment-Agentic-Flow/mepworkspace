import { TestBed } from '@angular/core/testing';
import { ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';

import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';

import { TrimbleLibraryContentProvider } from './trimble-library-content-provider';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import {
  ExtendedDiscoveryItem,
  TrimbleContentListItem,
} from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { TopazComponentContentProvider } from './topaz-component-content-provider';
import { TrimbleContentExplorerHelperService } from '../../../../../../../shared/estimating/item-library/feature/src/lib/services/trimble-content-explorer-helper.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('TrimbleLibraryContentProvider', () => {
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;
  let topazComponentProvider: TopazComponentContentProvider;
  let trimbleContentExplorerHelperService: TrimbleContentExplorerHelperService;
  let estimateApi: EstimatesApi;

  beforeEach(() => {
    topazComponentProvider = MockService(TopazComponentContentProvider, {
      getContentDetails() {
        return EMPTY;
      },
    });

    trimbleContentExplorerApi = MockService(TrimbleContentExplorerApi, {
      getExtendedData() {
        return EMPTY;
      },
    });
    trimbleContentExplorerApi.extendedData$ = new BehaviorSubject<TrimbleContentListItem[]>([]);

    trimbleContentExplorerHelperService = MockService(TrimbleContentExplorerHelperService, {
      calculateCustomProperties(topazData, foundExtendedAttributesItem) {
        return { netPrice: 1000, discountMultiplier: 1,customLabor: 15, isPriceCompanyDefined: false, isLaborCompanyDefined: false } as ExtendedDiscoveryItem;
      },
    });

    estimateApi = MockService(EstimatesApi);
    spyOnAllFunctions(estimateApi);
    estimateApi.laborUnits$ = new BehaviorSubject(LaborUnits.TrimbleLabor);

    TestBed.configureTestingModule({
      providers: [
        TrimbleLibraryContentProvider,
        { provide: TrimbleContentExplorerApi, useValue: trimbleContentExplorerApi },
        { provide: TopazComponentContentProvider, useValue: topazComponentProvider },
        { provide: TrimbleContentExplorerHelperService, useValue: trimbleContentExplorerHelperService },
        { provide: EstimatesApi, useValue: estimateApi },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(TrimbleLibraryContentProvider);

    expect(subject).toBeDefined();
  });

  describe('Content Details', () => {
    it('should call getContentDetails', (done) => {
      const subject = TestBed.inject(TrimbleLibraryContentProvider);

      const contentItem = { itemId: 'id-1' } as ContentItem;

      spyOn(topazComponentProvider, 'getContentDetails').and.returnValue(of(contentItem));

      spyOn(trimbleContentExplorerApi, 'getExtendedData');

      subject.getContentDetails('id-1').subscribe(() => {
        expect(topazComponentProvider.getContentDetails).toHaveBeenCalledWith('id-1');
        done();
      });
    });

    it('should call get extended data from trimble content explorer api', (done) => {
      const subject = TestBed.inject(TrimbleLibraryContentProvider);

      const contentItem = { itemId: 'id-1' } as ContentItem;

      spyOn(topazComponentProvider, 'getContentDetails').and.returnValue(of(contentItem));

      spyOn(trimbleContentExplorerApi, 'getExtendedData');

      subject.getContentDetails('id-1').subscribe(() => {
        expect(trimbleContentExplorerApi.getExtendedData).toHaveBeenCalledWith(['id-1']);
        done();
      });
    });
  });

  it('should return the correctly mapped content item with custom net price', (done) => {
    const subject = TestBed.inject(TrimbleLibraryContentProvider);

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

    spyOn(topazComponentProvider, 'getContentDetails').and.returnValue(of(contentItem));
    spyOn(trimbleContentExplorerApi, 'getExtendedData');

    spyOn(trimbleContentExplorerHelperService, 'calculateCustomProperties').and.returnValue({
      netPrice: 2000,
      discountMultiplier: 2,
      customLabor: 10,
      isPriceCompanyDefined: true,
      isLaborCompanyDefined: false
    } as ExtendedDiscoveryItem);

    subject.getContentDetails('id-1').subscribe((item) => {
      expect(item).toEqual(
        jasmine.objectContaining({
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
          customLabor: 10,
          laborType: LaborUnits.TrimbleLabor,
          laborOrigin: null
        })
      );
      done();
    });
  });

  it('should return the correctly mapped content item with custom labor', (done) => {
    const subject = TestBed.inject(TrimbleLibraryContentProvider);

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

    spyOn(topazComponentProvider, 'getContentDetails').and.returnValue(of(contentItem));
    spyOn(trimbleContentExplorerApi, 'getExtendedData');

    spyOn(trimbleContentExplorerHelperService, 'calculateCustomProperties').and.returnValue({
      netPrice: 1000,
      discountMultiplier: 1,
      customLabor: 60,
      isPriceCompanyDefined: false,
      isLaborCompanyDefined: true
    } as ExtendedDiscoveryItem);

    subject.getContentDetails('id-1').subscribe((item) => {
      expect(item).toEqual(
        jasmine.objectContaining({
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
          netPrice: 1000,
          itemProps: { componentProp: 'value' },
          discountMultiplier: 1,
          priceOrigin: null,
          customLabor: 60,
          laborType: LaborUnits.TrimbleLabor,
          laborOrigin: LaborOrigin.CompanyDefined
        })
      );
      done();
    });
  });

  it('should return the correctly mapped content item with Labor Origin not set for laborType not Trimble labor', (done) => {
    const subject = TestBed.inject(TrimbleLibraryContentProvider);
    (estimateApi.laborUnits$ as Subject<LaborUnits>).next(LaborUnits.MCAALabor);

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

    spyOn(topazComponentProvider, 'getContentDetails').and.returnValue(of(contentItem));
    spyOn(trimbleContentExplorerApi, 'getExtendedData');

    spyOn(trimbleContentExplorerHelperService, 'calculateCustomProperties').and.returnValue({
      netPrice: 2000,
      discountMultiplier: 2,
      customLabor: 60,
      isPriceCompanyDefined: true,
      isLaborCompanyDefined: true
    } as ExtendedDiscoveryItem);

    subject.getContentDetails('id-1').subscribe((item) => {
      expect(item).toEqual(
        jasmine.objectContaining({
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
          customLabor: 60,
          laborType: LaborUnits.MCAALabor,
          laborOrigin: null
        })
      );
      done();
    });
  });
});
