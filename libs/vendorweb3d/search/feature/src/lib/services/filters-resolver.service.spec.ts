import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { of, Subject } from 'rxjs';
import { FiltersResolverService } from './filters-resolver.service';
import { FILTERS_DATA_MOCK } from '@hcworkspace/vendorweb3d/search/model';
import { SearchActions, Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

describe('FiltersResolverService', () => {
  let actions$: Subject<any>;

  const storeStub = {
    dispatch() {},
  };

  const searchFacadeStub = {
    loadFilters: () => {
      return of(FILTERS_DATA_MOCK);
    },
  };

  beforeEach(() => {
    actions$ = new Subject();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        FiltersResolverService,
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
        { provide: Vendorweb3dSearchFacade, useFactory: () => searchFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const service: FiltersResolverService = TestBed.inject(FiltersResolverService);
    expect(service).toBeTruthy();
  });

  it('should loadFilters on the search facade', () => {
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    const loadFiltersSpy = jest.spyOn(searchFacade, 'loadFilters');

    const emits = [];
    const service = TestBed.inject(FiltersResolverService);
    service.resolve().subscribe((filters) => emits.push(filters));

    expect(loadFiltersSpy).toHaveBeenCalled();
  });

  it('should provide true on action loadFiltersDataSuccess', () => {
    const service = TestBed.inject(FiltersResolverService);
    const emits = [];
    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));
    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));
    actions$.next(SearchActions.loadFiltersDataSuccess({ filters: FILTERS_DATA_MOCK }));
    expect(emits[0]).toEqual(true);
  });

  it('should provide false on action loadFiltersDataFailure', () => {
    const service = TestBed.inject(FiltersResolverService);
    const emits = [];
    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));
    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));
    actions$.next(SearchActions.loadFiltersDataFailure({ errorMessage: '' }));
    expect(emits[0]).toEqual(false);
  });
});
