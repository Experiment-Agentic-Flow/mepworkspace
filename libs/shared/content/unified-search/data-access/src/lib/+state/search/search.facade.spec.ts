import { TestBed } from '@angular/core/testing';
import { SearchFacade } from './search.facade';
import { provideMockStore } from '@ngrx/store/testing';
import * as SearchActions from './search.actions';
import { of, EMPTY } from 'rxjs';
import * as SearchQuery from './search.selectors';
import { ScopedStore } from '../scope/scoped.store';
import { MockService } from 'ng-mocks';

describe('SearchFacade', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const scopedStoreStub = MockService(ScopedStore, { select: () => EMPTY });
    TestBed.configureTestingModule({
      providers: [SearchFacade, { provide: ScopedStore, useFactory: () => scopedStoreStub }, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SearchFacade);
    expect(subject).toBeTruthy();
  });

  describe('pageNumber$', () => {
    it('should return the page number of search results paging', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
          if (selector.name === SearchQuery.getPageNumber.name) {
            return of(2);
          }

          return EMPTY;
        });

      const subject = TestBed.inject(SearchFacade);

      const emits = [];
      subject.pageNumber$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(2);
    });
  });

  describe('searchFailed$', () => {
    [true, false].forEach((testCase) => {
      it('should return the current status of search', (done) => {
        const mockStore = TestBed.inject(ScopedStore);
        mockStore.select = jest
          .fn()
          .mockName('select')
          .mockImplementation((selector) => {
            if (selector.name === SearchQuery.getSearchFailed.name) {
              return of(testCase);
            }

            return EMPTY;
          });

        const subject = TestBed.inject(SearchFacade);

        subject.searchFailed$.subscribe((result) => {
          expect(result).toEqual(testCase);
          done();
        });
      });
    });
  });

  describe('pageSize$', () => {
    it('should return the current page size', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
          if (selector === SearchQuery.getPageSize) {
            return of(60);
          }

          return EMPTY;
        });

      const subject = TestBed.inject(SearchFacade);

      const emits = [];
      subject.pageSize$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(60);
    });
  });

  describe('searchResults$', () => {
    it('should return the list of search results', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
          if (selector === SearchQuery.getSearchResults) {
            return of(['search-result-1', 'search-result-2']);
          }

          return EMPTY;
        });

      const subject = TestBed.inject(SearchFacade);

      const emits = [];
      subject.searchResults$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(['search-result-1', 'search-result-2']);
    });
  });

  describe('searchTerm$', () => {
    it('should return the current search term', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
          if (selector === SearchQuery.getSearchTerm) {
            return of('search-term');
          }

          return EMPTY;
        });

      const subject = TestBed.inject(SearchFacade);

      const emits = [];
      subject.searchTerm$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual('search-term');
    });
  });

  describe('searchResultsCleared$', () => {
    it('should return the flag indicating that search results have been cleared', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
          if (selector === SearchQuery.getSearchResultsCleared) {
            return of(true);
          }
          return EMPTY;
        });

      const subject = TestBed.inject(SearchFacade);

      const emits = [];
      subject.searchResultsCleared$.subscribe((result) => emits.push(result));
      expect(emits[0]).toBeTrue();
    });
  });

  describe('totalResultsCount$', () => {
    it('should return the total count of search results', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
          if (selector === SearchQuery.getTotalResultsCount) {
            return of(9);
          }

          return EMPTY;
        });

      const subject = TestBed.inject(SearchFacade) as SearchFacade;

      const emits = [];
      subject.totalResultsCount$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(9);
    });
  });

  describe('resultDetails$', () => {
    it('should return the result details of search results', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
          if (selector.name === SearchQuery.getResultDetails.name) {
            return of([{ id: 'id', items: [{ id: 'id', productName: 'name' }] }]);
          }

          return EMPTY;
        });

      const subject = TestBed.inject(SearchFacade);

      const emits = [];
      subject.resultDetails$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual([{ id: 'id', items: [{ id: 'id', productName: 'name' }] }]);
    });
  });

  describe('clearState', () => {
    it('should dispatch an action to clear the search state', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = <SearchFacade>TestBed.inject(SearchFacade);

      subject.clearState();

      expect(mockStore.dispatch).toHaveBeenCalledWith(SearchActions.clearState());
    });
  });

  describe('searchResultsPageChanged', () => {
    it('should dispatch an action to go to a selected page', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = <SearchFacade>TestBed.inject(SearchFacade);

      subject.updatePageNumber(2, 4);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        SearchActions.searchResultsPageChanged({ pageNumber: 2, pageSize: 4 })
      );
    });
  });

  describe('updatePageSize', () => {
    it('should dispatch an action to update the page size', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = <SearchFacade>TestBed.inject(SearchFacade);

      subject.updatePageSize(70);

      expect(mockStore.dispatch).toHaveBeenCalledWith(SearchActions.pageSizeUpdated({ pageSize: 70 }));
    });
  });

  describe('updateSearchTerm', () => {
    it('should dispatch an action to update the search term', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = <SearchFacade>TestBed.inject(SearchFacade);

      subject.updateSearchTerm('search-term');

      expect(mockStore.dispatch).toHaveBeenCalledWith(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));
    });
  });

  describe('updateSelectedSearchResults', () => {
    it('should dispatch an action to store the list of currently selected item ids', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = <SearchFacade>TestBed.inject(SearchFacade);

      subject.updateSelectedSearchResults([{ id: 'key-1' }, { id: 'key-2' }]);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        SearchActions.searchResultsSelected([{ id: 'key-1' }, { id: 'key-2' }])
      );
    });
  });

  describe('clearSelectedSearchResults', () => {
    it('should dispatch an action to clear the list of currently selected search result keys', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = <SearchFacade>TestBed.inject(SearchFacade);

      subject.clearSelectedSearchResults();

      expect(mockStore.dispatch).toHaveBeenCalledWith(SearchActions.clearSearchResultsKeys());
    });
  });

  describe('loadResultDetails', () => {
    it('should dispatch an action to load the details of a specific search result', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = <SearchFacade>TestBed.inject(SearchFacade);

      subject.loadResultDetails('id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(SearchActions.loadResultDetails({ itemId: 'id' }));
    });
  });
});
