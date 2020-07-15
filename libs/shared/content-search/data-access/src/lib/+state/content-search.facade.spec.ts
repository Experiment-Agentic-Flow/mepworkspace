import { TestBed } from '@angular/core/testing';
import { ContentSearchFacade } from './content-search.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import * as ContentSearchActions from './content-search.actions';
import { of } from 'rxjs';

describe('ContentSearchFacade', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentSearchFacade,
        provideMockStore()
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(ContentSearchFacade);
    expect(subject).toBeTruthy();
  });

  it('should be created', () => {
    const subject = TestBed.get(ContentSearchFacade);
    expect(subject).toBeTruthy();
  });

  describe('searchTerm$', () => {
    it('should return the current search term', () => {
      const mockStore = TestBed.get(Store);
      mockStore.select = jasmine.createSpy('select').and.returnValue(of('search-term'));

      const subject = TestBed.get(ContentSearchFacade);

      const emits = [];
      subject.searchTerm$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual('search-term');
    });
  });

  describe('searchResults$', () => {
    it('should return the list of search results', () => {
      const mockStore = TestBed.get(Store);
      mockStore.select = jasmine.createSpy('select').and.returnValue(of(['search-result-1', 'search-result-2']));

      const subject = TestBed.get(ContentSearchFacade);

      const emits = [];
      subject.searchTerm$.subscribe(result => emits.push(result));

      expect(emits[0]).toEqual(['search-result-1', 'search-result-2']);
    });
  });

  describe('updateSearchTerm', () => {
    it('should dispatch an action to update the search term', () => {
      const mockStore = TestBed.get(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentSearchFacade>TestBed.get(ContentSearchFacade);

      subject.updateSearchTerm('search-term');

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.updateSearchTerm('search-term'));
    });
  });

  describe('loadPagedSearchResults', () => {
    it('should dispatch an action to go to a given page', () => {
      const mockStore = TestBed.get(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentSearchFacade>TestBed.get(ContentSearchFacade);

      subject.gotoPage(2, 4);

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.loadPagedSearchResults({ pageNumber: 2, pageSize: 4 }));
    });
  });

  describe('cancelSearch', () => {
    it('should dispatch an action to cancel the search', () => {
      const mockStore = TestBed.get(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentSearchFacade>TestBed.get(ContentSearchFacade);

      subject.cancelSearch();

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.cancelSearch())
    });
  });

  describe('itemsSelected', () => {
    it('should dispatch an action to store the list of currently selected item ids', () => {
      const mockStore = TestBed.get(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentSearchFacade>TestBed.get(ContentSearchFacade);

      subject.searchResultsSelected(['key-1', 'key-2']);

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.searchResultsSelected(['key-1', 'key-2']))
    });
  });
  
});