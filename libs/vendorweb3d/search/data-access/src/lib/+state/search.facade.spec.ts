import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dSearchFacade } from './search.facade';
import * as SearchActions from './search.actions';
import { SearchPartialState } from './search.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import {
  MOCK_DOWNLOAD_FILES,
  MOCK_RECORD_COUNT,
  MOCK_SEARCH_KEY,
  MOCK_START_INDEX,
  ProductDetailsFile,
} from '@hcworkspace/vendorweb3d/shared/model';
import { FILTER_INITIAL_STATE, GRID_COLUMN_COUNT_THREE, SearchLoadTypes } from '@hcworkspace/vendorweb3d/search/model';

describe('SearchFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<SearchPartialState>;
  let searchFacade: Vendorweb3dSearchFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [Vendorweb3dSearchFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<SearchPartialState>;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('General', () => {
    it('should be created', () => {
      expect(searchFacade).toBeTruthy();
    });
  });

  describe('Tree Data', () => {
    it('loadTreeData should dispatch a loadTreeData action', () => {
      searchFacade.loadTreeData();
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.loadTreeData());
    });

    it('toggleTreeView should dispatch a toggleTreeView action', () => {
      searchFacade.toggleTreeView(true);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.toggleTreeView({ toggleTreeView: true }));
    });

    it('should dispatch an action to refresh toggleTreeView from state', () => {
      searchFacade.resetToggleTreeView();
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.resetToggleTreeView());
    });
  });

  describe('Download', () => {
    it('should dispatch addDownloads action', () => {
      const productFiles: ProductDetailsFile[] = [
        { id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 },
      ];
      searchFacade.addDownloads(productFiles);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.addDownloads({ productFiles }));
    });

    it('should dispatch removeDownload action', () => {
      const productFileId = '1';
      searchFacade.removeDownload(productFileId);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.removeDownload({ productFileId }));
    });

    it('should dispatch clearDownloadsList action', () => {
      searchFacade.clearDownloadsList();
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.clearDownloadsList());
    });

    it('should dispatch loadDownloadHistory action', () => {
      searchFacade.loadDownloadHistory(MOCK_RECORD_COUNT, MOCK_START_INDEX);
      expect(store.dispatch).toHaveBeenCalledWith(
        SearchActions.loadDownloadHistory({ pageSize: MOCK_RECORD_COUNT, pageNumber: MOCK_START_INDEX })
      );
    });

    it('should dispatch clearDownloadFiles action', () => {
      searchFacade.clearDownloadFiles();
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.clearDownloadFiles());
    });

    it('should dispatch downloadFiles action', () => {
      const params = [{ productId: 1, fileTypes: ['itm'] }];
      searchFacade.downloadFiles(params);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.downloadFiles({ params }));
    });
  });

  describe('Schedule', () => {
    it('selectSchedule should dispatch a selectSchedule action', () => {
      const path = '0\\0\\0';
      const schedulePath = 'ABB\\Steel';
      searchFacade.selectSchedule(path, schedulePath);
      expect(store.dispatch).toHaveBeenCalledWith(
        SearchActions.selectSchedule({ selectedSchedule: { path, schedulePath } })
      );
    });
  });

  describe('Product Management', () => {
    it('loadProducts should dispatch a loadProducts action', () => {
      searchFacade.loadProducts(SearchLoadTypes.New, MOCK_SEARCH_KEY, MOCK_RECORD_COUNT, MOCK_START_INDEX, []);
      expect(store.dispatch).toHaveBeenCalledWith(
        SearchActions.loadProducts({
          mode: SearchLoadTypes.New,
          searchWords: MOCK_SEARCH_KEY,
          pageSize: MOCK_RECORD_COUNT,
          pageNumber: MOCK_START_INDEX,
          filters: [],
        })
      );
    });

    it('clearSearchResults should dispatch an action to clear search results from state', () => {
      searchFacade.clearSearchResults();
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.clearSearchResults());
    });
  });

  describe('Grid and Filters', () => {
    it('setGridColumnCount should dispatch an action to set grid column count', () => {
      searchFacade.setGridColumnCount(GRID_COLUMN_COUNT_THREE);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.setGridColumnCount({ count: GRID_COLUMN_COUNT_THREE }));
    });

    it('should dispatch an action to set null grid column count', () => {
      searchFacade.setGridColumnCount(null);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.setGridColumnCount({ count: null }));
    });

    it('should dispatch loadFilters', () => {
      searchFacade.loadFilters();
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.loadFiltersData());
    });

    it('setFiltersState should dispatch an action to set filters', () => {
      searchFacade.setFiltersState(FILTER_INITIAL_STATE);
      expect(store.dispatch).toHaveBeenCalledWith(
        SearchActions.setFiltersState({ filtersState: FILTER_INITIAL_STATE })
      );
    });

    it('should dispatch an action to set null filters', () => {
      searchFacade.setFiltersState(null);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.setFiltersState({ filtersState: null }));
    });
  });

  describe('Route Folder Popup', () => {
    it('setHideRouteFolderPopup should dispatch an action to set hide route folder popup', () => {
      searchFacade.setHideRouteFolderPopup(true);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.setHideRouteFolderPopup({ value: true }));
    });

    it('should dispatch an action to set null hide route folder popup', () => {
      searchFacade.setHideRouteFolderPopup(null);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.setHideRouteFolderPopup({ value: null }));
    });
  });
});
