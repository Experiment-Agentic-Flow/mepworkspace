import { TestBed } from '@angular/core/testing';
import { ContentSearchFacade } from './content-search.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import * as ContentSearchActions from './content-search.actions';
import { of, EMPTY } from 'rxjs';
import { contentSearchQuery } from './content-search.selectors';

describe('ContentSearchFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ContentSearchFacade, provideMockStore()]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentSearchFacade);
    expect(subject).toBeTruthy();
  });

  describe('searchTerm$', () => {
    it('should return the current search term', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === contentSearchQuery.getSearchTerm) {
          return of('search-term');
        }

        return EMPTY;
      });

      const subject = TestBed.inject(ContentSearchFacade);

      const emits = [];
      subject.searchTerm$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual('search-term');
    });
  });

  describe('searchResults$', () => {
    it('should return the list of search results', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === contentSearchQuery.getSearchResults) {
          return of(['search-result-1', 'search-result-2']);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(ContentSearchFacade);

      const emits = [];
      subject.searchResults$.subscribe(result => emits.push(result));

      expect(emits[0]).toEqual(['search-result-1', 'search-result-2']);
    });
  });

  describe('totalResultsCount$', () => {
    it('should return the total count of search results', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === contentSearchQuery.getTotalResultsCount) {
          return of(9);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;

      const emits = [];
      subject.totalResultsCount$.subscribe(result => emits.push(result));

      expect(emits[0]).toEqual(9);
    });
  });

  describe('pageNumber$', () => {
    it('should return the page number of search results paging', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === contentSearchQuery.getPageNumber) {
          return of(2);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(ContentSearchFacade);

      const emits = [];
      subject.pageNumber$.subscribe(result => emits.push(result));

      expect(emits[0]).toEqual(2);
    });
  });

  describe('filterCategories$', () => {
    it('should query state for filter categories', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === contentSearchQuery.getFilterCategories) {
          return of(['filter-1', 'filter-2']);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(ContentSearchFacade);

      const emits = [];
      subject.filterCategories$.subscribe(result => emits.push(result));

      expect(emits[0]).toEqual(['filter-1', 'filter-2']);
    });
  });

  describe('selectedFilterCategories$', () => {
    it('should query state for filter categories', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === contentSearchQuery.getSelectedFilterCategories) {
          return of(['selected-filter-1', 'selected-filter-2']);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(ContentSearchFacade);

      const emits = [];
      subject.selectedFilterCategories$.subscribe(result => emits.push(result));

      expect(emits[0]).toEqual(['selected-filter-1', 'selected-filter-2']);
    });
  });

  describe('updateSearchTerm', () => {
    it('should dispatch an action to update the search term', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentSearchFacade>TestBed.inject(ContentSearchFacade);

      subject.updateSearchTerm('search-term');

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.updateSearchTerm('search-term'));
    });
  });

  describe('loadPagedSearchResults', () => {
    it('should dispatch an action to go to a given page', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentSearchFacade>TestBed.inject(ContentSearchFacade);

      subject.updatePageNumber(2, 4);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        ContentSearchActions.loadPagedSearchResults({ pageNumber: 2, pageSize: 4 })
      );
    });
  });

  describe('cancelSearch', () => {
    it('should dispatch an action to cancel the search', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentSearchFacade>TestBed.inject(ContentSearchFacade);

      subject.cancelSearch();

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.cancelSearch());
    });
  });

  describe('clearState', () => {
    it('should dispatch an action to clear the search state', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentSearchFacade>TestBed.inject(ContentSearchFacade);

      subject.clearState();

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.clearState());
    });
  });

  describe('updateSelectedSearchResults', () => {
    it('should dispatch an action to store the list of currently selected item ids', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentSearchFacade>TestBed.inject(ContentSearchFacade);

      subject.updateSelectedSearchResults(['key-1', 'key-2']);

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.searchResultsSelected(['key-1', 'key-2']))
    });
  });

  describe('loadFilterCategories', () => {
    it('should dispatch an action to load filter categories', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentSearchFacade>TestBed.inject(ContentSearchFacade);

      subject.loadFilterCategories();

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.loadFilterCategories());
    });
  });

  describe('filterCategorySelected', () => {
    it('should dispatch an action to store the selected filter', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentSearchFacade>TestBed.inject(ContentSearchFacade);

      subject.updateSelectedFilters(['filter-id-1']);

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.updatedSelectedFilters(['filter-id-1']));
    });
  });

  describe('pageSize$', () => {
    it('should return the current page size', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === contentSearchQuery.getPageSize) {
          return of(60);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(ContentSearchFacade);

      const emits = [];
      subject.pageSize$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(60);
    });
  });

  describe('updatePageSize', () => {
    it('should dispatch an action to update the page size', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentSearchFacade>TestBed.inject(ContentSearchFacade);

      subject.updatePageSize(70);

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.updatePageSize(70));
    });
  });

});
