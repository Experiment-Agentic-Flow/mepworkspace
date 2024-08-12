import { TestBed } from '@angular/core/testing';
import { TrimbleContentExplorerApiService } from './trimble-content-explorer-api.service';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as TrimbleContentExplorerActions from '../+state/trimble-content-explorer/trimble-content-explorer.actions';
import { TrimbleContentListItem } from '../models/trimble-content-list-item.model';
import { trimbleContentExplorerQuery } from '../+state/trimble-content-explorer/trimble-content-explorer.selectors';

describe('TrimbleContentExplorerApiService', () => {
  let store: MockStore;
  let trimbleContentExplorerApiService: TrimbleContentExplorerApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TrimbleContentExplorerApiService, provideMockStore()],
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

  describe('extendedData$', () => {
    it('should provide the extended data', () => {
      const expectedExtendedData = [
        {
          id: '1',
          itemProps: {
            discountMultiplier: 10,
            netPrice: 1122,
            customLabor: 3,
          },
        } as TrimbleContentListItem,
      ] as TrimbleContentListItem[];

      store.overrideSelector(trimbleContentExplorerQuery.getExtendedData, expectedExtendedData);

      const emits = [];
      trimbleContentExplorerApiService.extendedData$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(expectedExtendedData);
    });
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
});
