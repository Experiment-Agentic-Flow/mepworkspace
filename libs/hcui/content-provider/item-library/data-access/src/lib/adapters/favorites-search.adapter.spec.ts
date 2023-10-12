import { TestBed } from '@angular/core/testing';
import { FavoritesSearchAdapter } from './favorites-search.adapter';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FavoritesSearchService } from '../services/favorites-search.service';
import { MyContentDataAccessConfig } from '../config/my-content-access.config';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { StateService } from '../application-services/state.service';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

describe('FavoritesSearchAdapter', () => {
  beforeEach(async () => {
    const config: MyContentDataAccessConfig = {
      itemLibraryURI: 'http://Test-Favorites',
      itemManagerFolderURI: 'http://Test-Favorites/folders',
      favoriteURI: 'http://Test-Favorite',
    };
    const favoritesSearchServiceStub = <FavoritesSearchService>{
      loadFavoriteLists() {},
    };
    const stateServiceStub = <any>{
      selectedEstimate$: of(),
    };
    const contentListManagementServiceStub = <ContentListManagementService>{
      loadLists([]) {},
    };
    const licenseFacade = <LicenseFacade>{
      featureDevFavouritesNewUX$: of(false),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        FavoritesSearchAdapter,
        { provide: MyContentDataAccessConfig, useFactory: () => config },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: FavoritesSearchService, useFactory: () => favoritesSearchServiceStub },
        { provide: ContentListManagementService, useFactory: () => contentListManagementServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
      ],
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

  describe('Keyword Search', () => {
    it('should be configured to NOT support keyword search', () => {
      const subject = TestBed.inject(FavoritesSearchAdapter);
      expect(subject.keywordSearchSupported).toEqual(false);
    });
  });

  describe('Search', () => {
    it('should set the filterKey to the value of the last filter in the list then load favorite items', () => {
      const favoriteServiceStub = TestBed.inject(FavoritesSearchService);
      favoriteServiceStub.loadFavoriteItems = jasmine
        .createSpy('loadFavoriteItems')
        .and.returnValue(of([{ description: 'Test item' }]));
      const subject = TestBed.inject(FavoritesSearchAdapter);

      const emits = [];
      subject
        .runSearchQuery({
          searchTerm: '',
          filters: <any>[{ filterKey: 'abc123' }, { filterKey: 'faveListId' }],
        })
        .subscribe((results) => emits.push(results));

      expect(favoriteServiceStub.loadFavoriteItems).toHaveBeenCalledWith('faveListId');
      expect(emits[0]).toEqual({ data: [{ description: 'Test item' }] });
    });

    using.cases([null], [[]]).it('should return an empty list if no filters', (filters) => {
      const favoriteServiceStub = TestBed.inject(FavoritesSearchService);
      favoriteServiceStub.loadFavoriteItems = jasmine.createSpy('loadFavoriteItems');
      const subject = TestBed.inject(FavoritesSearchAdapter);

      let emits = [];
      subject
        .runSearchQuery({
          searchTerm: '',
          filters: filters,
        })
        .subscribe((results) => (emits = results.data));

      expect(favoriteServiceStub.loadFavoriteItems).not.toHaveBeenCalled();
      expect(emits.length).toEqual(0);
    });

    it('should return an empty list if search params are null', () => {
      const favoriteServiceStub = TestBed.inject(FavoritesSearchService);
      favoriteServiceStub.loadFavoriteItems = jasmine.createSpy('loadFavoriteItems');
      const subject = TestBed.inject(FavoritesSearchAdapter);

      let emits = [];
      subject.runSearchQuery(null).subscribe((results) => (emits = results.data));

      expect(favoriteServiceStub.loadFavoriteItems).not.toHaveBeenCalled();
      expect(emits.length).toEqual(0);
    });
  });

  describe('loadFilterCategories()', () => {
    using
      .cases(['Electrical', 'US'], ['Electrical', 'CH'], ['Mechanical', 'US'], ['Mechanical', 'CH'])
      .it(
        'should return favorite lists that match the industry and region of the selected estimate',
        (industry, region) => {
          const mockFavorite = <any>{ id: 'abc123', name: 'favetyfave', industry: industry, region: region };
          const mockFavorite2 = <any>{ id: 'def456', name: 'flavetyflave', industry: industry, region: region };
          const mockFavoriteList = [mockFavorite, mockFavorite2];
          const mockSelectedEstimate = <any>{ industry: industry, region: region };

          const favoriteServiceStub = TestBed.inject(FavoritesSearchService);
          const listsSpy = spyOn(favoriteServiceStub, 'loadFavoriteLists').and.returnValue(of(mockFavoriteList));

          const stateServiceStub = TestBed.inject(StateService);
          stateServiceStub.selectedEstimate$ = of(mockSelectedEstimate);

          const subject = TestBed.inject(FavoritesSearchAdapter);

          let emits = [];

          subject.loadFilterCategories().subscribe((results) => (emits = results));

          expect(listsSpy).toHaveBeenCalled();
          expect(emits.length).toEqual(2);
          expect(emits[0].filterKey).toEqual('abc123');
          expect(emits[1].filterKey).toEqual('def456');
        }
      );

    it('should not return favorite lists that dont match the industry  of the selected estimate', () => {
      const mockFavorite = <any>{ id: 'abc123', name: 'favetyfave', industry: 'Electrical', region: 'US' };
      const mockFavorite2 = <any>{ id: 'def456', name: 'flavetyflave', industry: 'Electrical', region: 'CA' };
      const mockFavoriteList = [mockFavorite, mockFavorite2];
      const mockSelectedEstimate = <any>{ industry: 'Mechanical', region: 'US' };

      const favoriteServiceStub = TestBed.inject(FavoritesSearchService);
      const listsSpy = spyOn(favoriteServiceStub, 'loadFavoriteLists').and.returnValue(of(mockFavoriteList));

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.selectedEstimate$ = of(mockSelectedEstimate);

      const subject = TestBed.inject(FavoritesSearchAdapter);

      let emits = [];

      subject.loadFilterCategories().subscribe((results) => (emits = results));

      expect(listsSpy).toHaveBeenCalled();
      expect(emits.length).toEqual(0);
    });

    it('should not return favorite lists that  match the industry but not the region of the selected estimate', () => {
      const mockFavorite = <any>{ id: 'abc123', name: 'favetyfave', industry: 'Electrical', region: 'US' };
      const mockFavorite2 = <any>{ id: 'def456', name: 'flavetyflave', industry: 'Electrical', region: 'CA' };
      const mockFavoriteList = [mockFavorite, mockFavorite2];
      const mockSelectedEstimate = <any>{ industry: 'Electrical', region: 'US' };

      const favoriteServiceStub = TestBed.inject(FavoritesSearchService);
      const listsSpy = spyOn(favoriteServiceStub, 'loadFavoriteLists').and.returnValue(of(mockFavoriteList));

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.selectedEstimate$ = of(mockSelectedEstimate);

      const subject = TestBed.inject(FavoritesSearchAdapter);

      let emits = [];

      subject.loadFilterCategories().subscribe((results) => (emits = results));

      expect(listsSpy).toHaveBeenCalled();
      expect(emits.length).toEqual(1);
      expect(emits[0].filterKey).toEqual('abc123');
    });

    it('should return favorite lists that  match the industry of the estimate but the favorite region is falsy ', () => {
      const mockFavorite = <any>{ id: 'abc123', name: 'favetyfave', industry: 'Electrical', region: '' };
      const mockFavorite2 = <any>{ id: 'def456', name: 'flavetyflave', industry: 'Electrical', region: 'CA' };
      const mockFavoriteList = [mockFavorite, mockFavorite2];
      const mockSelectedEstimate = <any>{ industry: 'Electrical', region: 'US' };

      const favoriteServiceStub = TestBed.inject(FavoritesSearchService);
      const listsSpy = spyOn(favoriteServiceStub, 'loadFavoriteLists').and.returnValue(of(mockFavoriteList));

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.selectedEstimate$ = of(mockSelectedEstimate);

      const subject = TestBed.inject(FavoritesSearchAdapter);

      let emits = [];

      subject.loadFilterCategories().subscribe((results) => (emits = results));

      expect(listsSpy).toHaveBeenCalled();
      expect(emits.length).toEqual(1);
      expect(emits[0].filterKey).toEqual('abc123');
    });

    it('should sort the favorite list by non seed data and then by sort order', () => {
      const mockFavoriteList = <any>[
        { id: 'h', isSeedData: true, sortOrder: null, industry: 'Electrical' },
        { id: 'g', isSeedData: true, sortOrder: 1, industry: 'Electrical' },
        { id: 'f', isSeedData: false, sortOrder: 1, industry: 'Electrical' },
        { id: 'e', isSeedData: false, sortOrder: 2, industry: 'Electrical' },
        { id: 'd', isSeedData: true, sortOrder: 2, industry: 'Electrical' },
        { id: 'c', isSeedData: false, sortOrder: null, industry: 'Electrical' },
        { id: 'b', isSeedData: true, sortOrder: 4, industry: 'Electrical' },
        { id: 'a', isSeedData: false, sortOrder: 3, industry: 'Electrical' },
      ];

      const mockSelectedEstimate = <any>{ industry: 'Electrical' };

      const favoriteServiceStub = TestBed.inject(FavoritesSearchService);
      const listsSpy = spyOn(favoriteServiceStub, 'loadFavoriteLists').and.returnValue(of(mockFavoriteList));

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.selectedEstimate$ = of(mockSelectedEstimate);

      const subject = TestBed.inject(FavoritesSearchAdapter);

      let emits = [];

      subject.loadFilterCategories().subscribe((results) => (emits = results));

      expect(emits.length).toEqual(8);
      expect(emits[0].filterKey).toEqual('c');
      expect(emits[1].filterKey).toEqual('f');
      expect(emits[2].filterKey).toEqual('e');
      expect(emits[3].filterKey).toEqual('a');
      expect(emits[4].filterKey).toEqual('h');
      expect(emits[5].filterKey).toEqual('g');
      expect(emits[6].filterKey).toEqual('d');
      expect(emits[7].filterKey).toEqual('b');
    });

    using
      .cases(
        ['Electrical', 'US', null],
        ['Electrical', 'UK', null],
        ['Electrical', 'CH', 'de-CH'],
        ['Electrical', 'CH', 'fr-CH']
      )
      .it(
        'should show only the correct language lists for Swiss estimates, with no change for other regions',
        (industry, region, language) => {
          const mockFavoriteList = <any>[
            { id: 'fr-CH1', isSeedData: false, sortOrder: 1, industry: industry, region: 'CH', language: 'fr-CH' },
            { id: 'de-CH1', isSeedData: false, sortOrder: 2, industry: industry, region: 'CH', language: 'de-CH' },
            { id: 'de-CH2', isSeedData: false, sortOrder: 3, industry: industry, region: 'CH', language: 'de-CH' },
            { id: 'fr-CH2', isSeedData: false, sortOrder: 4, industry: industry, region: 'CH', language: 'fr-CH' },
            { id: 'US', isSeedData: false, sortOrder: 5, industry: industry, region: 'US' },
            { id: 'UK1', isSeedData: false, sortOrder: 6, industry: industry, region: 'UK' },
            { id: 'UK2', isSeedData: false, sortOrder: 7, industry: industry, region: 'UK' },
          ];

          const mockSelectedEstimate = <any>{ industry: industry, region: region, contentLanguage: language };

          const favoriteServiceStub = TestBed.inject(FavoritesSearchService);
          const listsSpy = spyOn(favoriteServiceStub, 'loadFavoriteLists').and.returnValue(of(mockFavoriteList));

          const stateServiceStub = TestBed.inject(StateService);
          stateServiceStub.selectedEstimate$ = of(mockSelectedEstimate);

          const subject = TestBed.inject(FavoritesSearchAdapter);

          let emits = [];

          subject.loadFilterCategories().subscribe((results) => (emits = results));

          if (region == 'US') {
            expect(emits.length).toEqual(1);
            expect(emits[0].filterKey).toEqual('US');
          }
          if (region == 'UK') {
            expect(emits.length).toEqual(2);
            expect(emits[0].filterKey).toEqual('UK1');
            expect(emits[1].filterKey).toEqual('UK2');
          }
          if (region == 'CH') {
            expect(emits.length).toEqual(2);
            expect(emits[0].filterKey).toEqual(language + '1');
            expect(emits[1].filterKey).toEqual(language + '2');
          }
        }
      );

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

      subject.loadFilterCategories().subscribe((results) => (emits = results));

      expect(listsSpy).toHaveBeenCalled();
      expect(emits.length).toEqual(0);
    });
  });

  describe('loadFilterSubCategories()', () => {
    it('should return an empty list', () => {
      const subject = TestBed.inject(FavoritesSearchAdapter);
      let emits = [];

      subject.loadFilterSubCategories('', '').subscribe((results) => (emits = results));

      expect(emits.length).toEqual(0);
    });
  });

  describe('Results Filtering', () => {
    it('should be configured to not support results filtering', () => {
      const subject = TestBed.inject(FavoritesSearchAdapter);
      expect(subject.resultsFilteringSupported).toEqual(false);
    });
  });

  describe('TruEst_DEV_FavouritesNewUX ON', () => {
    describe('loadFilterCategories()', () => {
      ['Electrical', 'Mechanical'].forEach((industry) => {
        it('should return favorite lists that matches the industry of the selected estimate', () => {
          const mockFavorite = <any>{ id: 'abc123', description: 'favetyfave', industry: industry };
          const mockFavorite2 = <any>{ id: 'def456', description: 'flavetyflave', industry: industry };
          const mockFavoriteList = [mockFavorite, mockFavorite2];
          const mockSelectedEstimate = <any>{ industry: industry };

          const contentListManagementServiceStub = TestBed.inject(ContentListManagementService);
          const listsSpy = spyOn(contentListManagementServiceStub, 'loadLists').and.returnValue(of(mockFavoriteList));

          const stateServiceStub = TestBed.inject(StateService);
          stateServiceStub.selectedEstimate$ = of(mockSelectedEstimate);

          const licenseFacade = TestBed.inject(LicenseFacade);
          licenseFacade.featureDevFavouritesNewUX$ = of(true);

          const subject = TestBed.inject(FavoritesSearchAdapter);

          let emits = [];

          subject.loadFilterCategories().subscribe((results) => (emits = results));

          expect(listsSpy).toHaveBeenCalled();
          expect(emits.length).toEqual(2);
          expect(emits[0].filterKey).toEqual('abc123');
          expect(emits[1].filterKey).toEqual('def456');
        });
      });
    });

    describe('loadFilterSubCategories()', () => {
      it('should return an empty list', () => {
        const mockFavorite = <any>{
          id: 'def456',
          description: 'flavetyflave',
          industry: 'Electrical',
          parentId: 'abc123',
        };
        const mockSelectedEstimate = <any>{ industry: 'Electrical' };

        const stateServiceStub = TestBed.inject(StateService);
        stateServiceStub.selectedEstimate$ = of(mockSelectedEstimate);

        const contentListManagementServiceStub = TestBed.inject(ContentListManagementService);
        const listsSpy = spyOn(contentListManagementServiceStub, 'loadLists').and.returnValue(of([mockFavorite]));

        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureDevFavouritesNewUX$ = of(true);

        const subject = TestBed.inject(FavoritesSearchAdapter);
        let emits = [];

        subject.loadFilterSubCategories('abc123', '').subscribe((results) => (emits = results));

        expect(listsSpy).toHaveBeenCalled();
        expect(emits.length).toEqual(1);
        expect(emits[0].filterKey).toEqual('def456');
      });
    });
  });
});
