import { TestBed } from '@angular/core/testing';
import { TrimbleContentExplorerApiService } from './trimble-content-explorer-api.service';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as TrimbleContentExplorerActions from '../+state/trimble-content-explorer/trimble-content-explorer.actions';
import { trimbleContentExplorerQuery } from '../+state/trimble-content-explorer/trimble-content-explorer.selectors';
import { MockService } from 'ng-mocks';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { TrimbleContentExplorerHelperService } from '../..';

describe('TrimbleContentExplorerApiService', () => {
  let store: MockStore;
  let trimbleContentExplorerApiService: TrimbleContentExplorerApiService;
  let trimbleContentExplorerHelperService: TrimbleContentExplorerHelperService;

  beforeEach(() => {
    trimbleContentExplorerHelperService = MockService(TrimbleContentExplorerHelperService, {
      updateContentItemsWithCustomProperties(
        contentItems: ContentItem[],
        laborUnit: LaborUnits
      ): Promise<ContentItem[]> {
        return Promise.resolve([]);
      },
      updateDiscoveryItemsWithCustomProperties(
        items: DiscoveryItem[],
        laborUnit: LaborUnits
      ): Promise<DiscoveryItem[]> {
        return Promise.resolve([]);
      },
    });

    TestBed.configureTestingModule({
      providers: [
        TrimbleContentExplorerApiService,
        provideMockStore(),
        { provide: TrimbleContentExplorerHelperService, useValue: trimbleContentExplorerHelperService },
      ],
    });

    store = TestBed.inject(MockStore);
    trimbleContentExplorerApiService = TestBed.inject(TrimbleContentExplorerApiService);
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(trimbleContentExplorerApiService).toBeTruthy();
  });

  describe('listId$', () => {
    it('should provide the listId', () => {
      const expectedListId = 'listId';

      store.overrideSelector(trimbleContentExplorerQuery.getListId, expectedListId);

      const emits = [];
      trimbleContentExplorerApiService.listId$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(expectedListId);
    });
  });

  describe('getExtendedData', () => {
    it('should get the extended data for a content list item', () => {
      store.dispatch = jest.fn();
      const topazIds = ['1', '2', '3'];

      trimbleContentExplorerApiService.getExtendedData(topazIds);

      expect(store.dispatch).toHaveBeenCalledWith(TrimbleContentExplorerActions.getExtendedData({ topazIds }));
    });
  });

  describe('updateContentItemsWithCustomProperties', () => {
    it('should call updateContentItemsWithCustomProperties from trimbleContentExplorerHelperService', () => {
      const updateContentItemsWithCustomPropertiesSpy = jest.spyOn(
        trimbleContentExplorerHelperService,
        'updateContentItemsWithCustomProperties'
      );

      const mockContentItems = [
        {
          catalog: 'item-catalog',
          catalogNumber: 'item-catalog-number',
          itemDescription: 'item-description',
          itemId: 'item-item-id',
          itemType: 'item-item-type',
          unitPrice: 123,
          discountMultiplier: 1,
          netPrice: 0,
        },
      ] as ContentItem[];
      const laborUnit = LaborUnits.TrimbleLabor;

      trimbleContentExplorerApiService.updateContentItemsWithCustomProperties(mockContentItems, laborUnit);

      expect(updateContentItemsWithCustomPropertiesSpy).toHaveBeenCalledWith(mockContentItems, laborUnit);
    });
  });

  describe('updateDiscoveryItemsWithCustomProperties', () => {
    it('should call updateDiscoveryItemsWithCustomProperties from trimbleContentExplorerHelperService', () => {
      const updateDiscoveryItemsWithCustomPropertiesSpy = jest.spyOn(
        trimbleContentExplorerHelperService,
        'updateDiscoveryItemsWithCustomProperties'
      );

      const mockDiscoveryItems = [
        {
          id: '1',
          itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
          manufacturerName: 'Powers Fasteners',
          itemType: 'Wedge Anchor',
          material: 'Steel',
          measureType: 'Count',
          catalogNumber: '7410SD1',
          color: 'Red',
          size: '3/8-16 x 2-1/4"',
          finish: 'Plated',
          installationType: 'Plated Steel',
          laborHours: undefined,
          priceQuantity: undefined,
          unitPrice: undefined,
        },
      ] as DiscoveryItem[];
      const laborUnit = LaborUnits.TrimbleLabor;

      trimbleContentExplorerApiService.updateDiscoveryItemsWithCustomProperties(mockDiscoveryItems, laborUnit);

      expect(updateDiscoveryItemsWithCustomPropertiesSpy).toHaveBeenCalledWith(mockDiscoveryItems, laborUnit);
    });
  });
});
