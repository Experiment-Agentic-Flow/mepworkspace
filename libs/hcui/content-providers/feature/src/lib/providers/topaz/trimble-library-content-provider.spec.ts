import { TestBed } from '@angular/core/testing';
import { ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';

import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';

import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { TrimbleContentExplorerHelperService } from '@hcworkspace/shared/estimating/item-library/util';
import {
  ExtendedDiscoveryItem,
  TrimbleContentListItem,
} from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { TopazComponentContentProvider } from './topaz-component-content-provider';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleLibraryContentProvider } from './trimble-library-content-provider';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';

describe('TrimbleLibraryContentProvider', () => {
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;
  let topazComponentProvider: TopazComponentContentProvider;
  let trimbleContentExplorerHelperService: TrimbleContentExplorerHelperService;
  let estimateApi: EstimatesApi;

  beforeEach(() => {

    estimateApi = MockService(EstimatesApi);
    estimateApi.selectedEstimate$ = of({
      id: '1111',
      name: 'test',
      physicalDrawings: [],
      version: 2,
    } as Estimate);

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
        return { netPrice: 1000, discountMultiplier: 1,customLabor: 15, isCompanyDefined: false } as ExtendedDiscoveryItem;
      },
      configureContentItem(contentItem, foundExtendedAttributesItem, laborUnits) {
        return {
          itemId: 'item-item-id',
          catalog: 'catalog',
          itemDescription: 'description',
          measureType: ItemMeasureType.Count
        } as ContentItem
      }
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

    it('should call calculate custom properties from trimble content explorer helper service', (done) => {
      const subject = TestBed.inject(TrimbleLibraryContentProvider);

      const contentItem = {
        itemId: 'id-1',
      } as ContentItem;
      const trimbleContentListItem: TrimbleContentListItem = {
        id: '1e'
      } as TrimbleContentListItem;
      (trimbleContentExplorerApi.extendedData$ as Subject<TrimbleContentListItem[]>).next([trimbleContentListItem]);

      spyOn(topazComponentProvider, 'getContentDetails').and.returnValue(of(contentItem));
      spyOn(trimbleContentExplorerHelperService, 'calculateCustomProperties');

      subject.getContentDetails('id-1').subscribe(() => {
        expect(trimbleContentExplorerHelperService.calculateCustomProperties).toHaveBeenCalledWith(contentItem as unknown as DiscoveryItem, trimbleContentListItem);
          done();
      });
    });

    it('should call calculate custom properties from trimble content explorer helper service', (done) => {
      const subject = TestBed.inject(TrimbleLibraryContentProvider);

      const contentItem = {
        itemId: 'id-1',
      } as ContentItem;

      const extendedDiscoveryItem: ExtendedDiscoveryItem = {
        netPrice: 1000,
        discountMultiplier: 1,
        customLabor: 60,
        isCompanyDefined: false,
        customLaborManuallyChanged: true
      } as ExtendedDiscoveryItem

      spyOn(topazComponentProvider, 'getContentDetails').and.returnValue(of(contentItem));
      spyOn(trimbleContentExplorerHelperService, 'calculateCustomProperties').and.returnValue(extendedDiscoveryItem);
      spyOn(trimbleContentExplorerHelperService, 'configureContentItem');

      subject.getContentDetails('id-1').subscribe(() => {
        expect(trimbleContentExplorerHelperService.configureContentItem).toHaveBeenCalledWith(contentItem, extendedDiscoveryItem, LaborUnits.TrimbleLabor);
          done();
      });
    });
  });
});
