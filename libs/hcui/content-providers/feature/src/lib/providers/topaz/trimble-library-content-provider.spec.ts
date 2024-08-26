import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';

import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';

import { ComponentPropertyMapper } from '../../utils/component-property-mapper';

import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TrimbleLibraryContentProvider } from './trimble-library-content-provider';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { TrimbleContentListItem } from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';

describe('TrimbleLibraryContentProvider', () => {
  let discoverySearchService: DiscoverySearchService;
  let componentPropertyMapper: ComponentPropertyMapper;
  let estimateApi: EstimatesApi;
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;

  beforeEach(() => {
    discoverySearchService = MockService(DiscoverySearchService, {
      getItemDetails() {
        return EMPTY;
      },
    });

    componentPropertyMapper = MockService(ComponentPropertyMapper);
    spyOnAllFunctions(componentPropertyMapper);

    estimateApi = MockService(EstimatesApi);
    spyOnAllFunctions(estimateApi);
    estimateApi.laborUnits$ = new BehaviorSubject(LaborUnits.TrimbleLabor);

    trimbleContentExplorerApi = MockService(TrimbleContentExplorerApi, {
      getExtendedData() {
        return EMPTY;
      },
    });
    trimbleContentExplorerApi.extendedData$ = new BehaviorSubject<TrimbleContentListItem[]>([]);

    TestBed.configureTestingModule({
      providers: [
        TrimbleLibraryContentProvider,
        { provide: DiscoverySearchService, useValue: discoverySearchService },
        { provide: ComponentPropertyMapper, useValue: componentPropertyMapper },
        { provide: EstimatesApi, useValue: estimateApi },
        { provide: TrimbleContentExplorerApi, useValue: trimbleContentExplorerApi },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(TrimbleLibraryContentProvider);

    expect(subject).toBeDefined();
  });

  describe('Content Details', () => {
    it('should call getItemDetails', (done) => {
      const subject = TestBed.inject(TrimbleLibraryContentProvider);

      (estimateApi.laborUnits$ as Subject<LaborUnits>).next(LaborUnits.MCAALabor);
      const discoveryItemResponse = { componentId: 'id-1' } as DiscoveryItemResponse;
      spyOn(discoverySearchService, 'getItemDetails').and.returnValue(of(discoveryItemResponse));

      spyOn(trimbleContentExplorerApi, 'getExtendedData');

      spyOn(discoveryItemMapper, 'mapToDiscoveryItem')
        .withArgs(discoveryItemResponse, LaborUnits.MCAALabor)
        .and.returnValue(<DiscoveryItem>{
          catalogNumber: 'catalog-number-1',
          id: 'id-1',
          itemDescription: 'item-description-1',
          itemType: 'item-type-1',
          installationType: 'installation-type-1',
          material: 'material-1',
          color: 'color-1',
          finish: 'finish-1',
          laborHours: 10,
          laborQuantity: 100,
          manufacturerName: 'manufacturer-name-1',
          measureType: 'Length',
          priceQuantity: 100,
          size: 'size-1',
          unitPrice: 1000,
        });

      subject.getContentDetails('id-1').subscribe(() => {
        expect(discoverySearchService.getItemDetails).toHaveBeenCalledWith('id-1');
        done();
      });
    });

    it('should call get extended data from trimble content explorer api', (done) => {
      const subject = TestBed.inject(TrimbleLibraryContentProvider);

      (estimateApi.laborUnits$ as Subject<LaborUnits>).next(LaborUnits.MCAALabor);

      const discoveryItemResponse = { componentId: 'id-1' } as DiscoveryItemResponse;
      spyOn(discoverySearchService, 'getItemDetails').and.returnValue(of(discoveryItemResponse));
      spyOn(trimbleContentExplorerApi, 'getExtendedData');

      spyOn(discoveryItemMapper, 'mapToDiscoveryItem')
        .withArgs(discoveryItemResponse, LaborUnits.MCAALabor)
        .and.returnValue(<DiscoveryItem>{
          catalogNumber: 'catalog-number-1',
          id: 'id-1',
          itemDescription: 'item-description-1',
          itemType: 'item-type-1',
          installationType: 'installation-type-1',
          material: 'material-1',
          color: 'color-1',
          finish: 'finish-1',
          laborHours: 10,
          laborQuantity: 100,
          manufacturerName: 'manufacturer-name-1',
          measureType: 'Length',
          priceQuantity: 100,
          size: 'size-1',
          unitPrice: 1000,
        });

      subject.getContentDetails('id-1').subscribe(() => {
        expect(trimbleContentExplorerApi.getExtendedData).toHaveBeenCalledWith(['id-1']);
        done();
      });
    });
  });

  it('should call component property mapper', (done) => {
    const subject = TestBed.inject(TrimbleLibraryContentProvider);

    (estimateApi.laborUnits$ as Subject<LaborUnits>).next(LaborUnits.MCAALabor);

    const discoveryItemResponse = { componentId: 'id-1' } as DiscoveryItemResponse;
    spyOn(discoverySearchService, 'getItemDetails').and.returnValue(of(discoveryItemResponse));
    spyOn(trimbleContentExplorerApi, 'getExtendedData');

    spyOn(discoveryItemMapper, 'mapToDiscoveryItem')
      .withArgs(discoveryItemResponse, LaborUnits.MCAALabor)
      .and.returnValue(<DiscoveryItem>{
        catalogNumber: 'catalog-number-1',
        id: 'id-1',
        itemDescription: 'item-description-1',
        itemType: 'item-type-1',
        installationType: 'installation-type-1',
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
        laborHours: 10,
        laborQuantity: 100,
        manufacturerName: 'manufacturer-name-1',
        measureType: 'Length',
        priceQuantity: 100,
        size: 'size-1',
        unitPrice: 1000,
      });

    subject.getContentDetails('id-1').subscribe(() => {
      expect(componentPropertyMapper.mapDiscoveryItemToComponent).toHaveBeenCalled();
      done();
    });
  });

  it('should return the correctly mapped content item when no extended data found', (done) => {
    const subject = TestBed.inject(TrimbleLibraryContentProvider);

    (estimateApi.laborUnits$ as Subject<LaborUnits>).next(LaborUnits.MCAALabor);

    const discoveryItemResponse = { componentId: 'id-1' } as DiscoveryItemResponse;
    spyOn(discoverySearchService, 'getItemDetails').and.returnValue(of(discoveryItemResponse));
    spyOn(trimbleContentExplorerApi, 'getExtendedData');

    (componentPropertyMapper.mapDiscoveryItemToComponent as jasmine.Spy).and.returnValue({
      componentProp: 'value',
    } as any);

    spyOn(discoveryItemMapper, 'mapToDiscoveryItem')
      .withArgs(discoveryItemResponse, LaborUnits.MCAALabor)
      .and.returnValue(<DiscoveryItem>{
        catalogNumber: 'catalog-number-1',
        id: 'id-1',
        itemDescription: 'item-description-1',
        itemType: 'item-type-1',
        installationType: 'installation-type-1',
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
        laborHours: 10,
        laborQuantity: 100,
        manufacturerName: 'manufacturer-name-1',
        measureType: 'Length',
        priceQuantity: 100,
        size: 'size-1',
        unitPrice: 1000,
      });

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
        })
      );
      done();
    });
  });

  it('should return the correctly mapped content item when extended data found', (done) => {
    const subject = TestBed.inject(TrimbleLibraryContentProvider);

    (estimateApi.laborUnits$ as Subject<LaborUnits>).next(LaborUnits.MCAALabor);

    const discoveryItemResponse = { componentId: 'id-1' } as DiscoveryItemResponse;
    spyOn(discoverySearchService, 'getItemDetails').and.returnValue(of(discoveryItemResponse));
    spyOn(trimbleContentExplorerApi, 'getExtendedData');

    (componentPropertyMapper.mapDiscoveryItemToComponent as jasmine.Spy).and.returnValue({
      componentProp: 'value',
    } as any);

    spyOn(discoveryItemMapper, 'mapToDiscoveryItem')
      .withArgs(discoveryItemResponse, LaborUnits.MCAALabor)
      .and.returnValue(<DiscoveryItem>{
        catalogNumber: 'catalog-number-1',
        id: 'id-1',
        itemDescription: 'item-description-1',
        itemType: 'item-type-1',
        installationType: 'installation-type-1',
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
        laborHours: 10,
        laborQuantity: 100,
        manufacturerName: 'manufacturer-name-1',
        measureType: 'Length',
        priceQuantity: 100,
        size: 'size-1',
        unitPrice: 1000,
      });

    (trimbleContentExplorerApi.extendedData$ as BehaviorSubject<TrimbleContentListItem[]>).next([
      {
        itemProps: {
          netPrice: 2000,
          discountMultiplier: 2,
          netPriceManuallyChanged: true,
        },
      } as TrimbleContentListItem,
    ]);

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
        })
      );
      done();
    });
  });
});
