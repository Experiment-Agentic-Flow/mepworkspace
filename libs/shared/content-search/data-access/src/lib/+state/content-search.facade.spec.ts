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
});