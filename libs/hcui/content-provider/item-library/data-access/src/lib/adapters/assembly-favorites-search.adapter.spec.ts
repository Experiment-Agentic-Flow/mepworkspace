import { TestBed } from '@angular/core/testing';
import { AssemblyFavoritesSearchAdapter } from './assembly-favorites-search.adapter';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MockService } from 'ng-mocks';
import { FavoritesSearchService } from '../services/favorites-search.service';
import { MyContentDataAccessConfig } from '../config/my-content-access.config';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

describe('AssemblyFavoritesSearchAdapter', () => {
  beforeEach(async () => {
    const config: MyContentDataAccessConfig = {
      itemLibraryURI: 'http://Test-Favorites',
      itemManagerFolderURI: 'http://Test-Favorites/folders',
      favoriteURI: 'http://Test-Favorite',
    };
    const favoritesSearchServiceStub = MockService(FavoritesSearchService, {
      loadFavoriteItems() {
        return EMPTY;
      },
    });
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
        AssemblyFavoritesSearchAdapter,
        { provide: MyContentDataAccessConfig, useFactory: () => config },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: FavoritesSearchService, useFactory: () => favoritesSearchServiceStub },
        { provide: ContentListManagementService, useFactory: () => contentListManagementServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyFavoritesSearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should return search results which not assemblies source', () => {
    const favoritesSearchService = TestBed.inject(FavoritesSearchService);
    spyOn(favoritesSearchService, 'loadFavoriteItems')
      .withArgs('filter-key-1')
      .and.returnValue(
        of(<any>[
          { id: '1', source: Catalog.BuildingData },
          { id: '2', source: Catalog.Assemblies },
        ])
      );
    const subject = TestBed.inject(AssemblyFavoritesSearchAdapter);

    const emits = [];
    subject.runSearchQuery(<any>{ filters: [{ filterKey: 'filter-key-1' }] }).subscribe((result) => emits.push(result));

    expect(emits[0].data.length).toEqual(1);
    expect(emits[0].data[0].id).toEqual('1');
  });

  it('should return search results which are not assembly library source', () => {
    const favoritesSearchService = TestBed.inject(FavoritesSearchService);
    spyOn(favoritesSearchService, 'loadFavoriteItems')
      .withArgs('filter-key-1')
      .and.returnValue(
        of(<any>[
          { id: '1', source: Catalog.BuildingData },
          { id: '2', source: Catalog.AssemblyLibrary },
        ])
      );
    const subject = TestBed.inject(AssemblyFavoritesSearchAdapter);

    const emits = [];
    subject.runSearchQuery(<any>{ filters: [{ filterKey: 'filter-key-1' }] }).subscribe((result) => emits.push(result));

    expect(emits[0].data.length).toEqual(1);
    expect(emits[0].data[0].id).toEqual('1');
  });
});
