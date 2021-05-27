import { TestBed } from "@angular/core/testing";
import { FavoritesSearchAdapter } from "./favorites-search.adapter";
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FavoritesSearchService } from '../services/favorites-search.service';
import { MyContentDataAccessConfig } from '../config/my-content-access.config';
import { of } from "rxjs";
import { using } from 'jasmine-test-cases';
import { StateService } from '../application-services/state.service';

describe('FavoritesSearchAdapter', () => {
  const config: MyContentDataAccessConfig = {
    itemLibraryURI: "http://Test-Favorites",
    itemManagerFolderURI:  "http://Test-Favorites/folders",
    favoriteURI: "http://Test-Favorite"
  };
  const favoritesSearchServiceStub = <FavoritesSearchService>{
    loadFavoriteLists() {}
  };

  const stateServiceStub = <any>{
    selectedEstimate$: of()
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        FavoritesSearchAdapter,
        { provide: MyContentDataAccessConfig, useFactory: () => config },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: FavoritesSearchService, useFactory: () => favoritesSearchServiceStub }]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(FavoritesSearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured to support category search', () => {
    const subject = TestBed.inject(FavoritesSearchAdapter) as FavoritesSearchAdapter;
    expect(subject.filterCategoriesSupported).toEqual(true);
  });

  it('should be configured to perform client side paging', () => {
    const subject = TestBed.inject(FavoritesSearchAdapter) as FavoritesSearchAdapter;
    expect(subject.paginationMode).toEqual('client');
  });

  describe('loadFilterCategories()', () => {

    using.cases('Electrical', 'Mechanical')
    .it('should return favorite lists that match the industry of the selected estimate', (industry) => {
      const mockFavorite = <any>{ id: 'abc123', name: 'favetyfave', industry: industry };
      const mockFavorite2 = <any>{ id: 'def456', name: 'flavetyflave', industry: industry };
      const mockFavoriteList = [mockFavorite, mockFavorite2];
      const mockSelectedEstimate = <any>{ industry: industry };

      const favoriteServiceStub = TestBed.inject(FavoritesSearchService);
      const listsSpy = spyOn(favoriteServiceStub, 'loadFavoriteLists').and.returnValue(of(mockFavoriteList));

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.selectedEstimate$ = of(mockSelectedEstimate);

      const subject = TestBed.inject(FavoritesSearchAdapter);

      let emits = [];

      subject.loadFilterCategories().subscribe(results => emits = results);

      expect(listsSpy).toHaveBeenCalled();
      expect(emits.length).toEqual(2);
      expect(emits[0].filterKey).toEqual('abc123');
      expect(emits[1].filterKey).toEqual('def456');
    });

    it('should return an empty list if there is no selected estimate', () => {
      const mockFavorite = <any>{ id: 'abc123', name: 'favetyfave', industry: 'Electrical' };
      const mockFavorite2 = <any>{ id: 'def456', name: 'flavetyflave', industry: 'Electrical' };
      const mockFavoriteList = [mockFavorite, mockFavorite2];
      const mockSelectedEstimate = null;

      const favoriteServiceStub = TestBed.inject(FavoritesSearchService);
      const listsSpy = spyOn(favoriteServiceStub, 'loadFavoriteLists').and.returnValue(of(mockFavoriteList));

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.selectedEstimate$ = of(mockSelectedEstimate);

      const subject = TestBed.inject(FavoritesSearchAdapter);

      let emits = [];

      subject.loadFilterCategories().subscribe(results => emits = results);

      expect(listsSpy).toHaveBeenCalled();
      expect(emits.length).toEqual(0);
    });
  });
 
});
