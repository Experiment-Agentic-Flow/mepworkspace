import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import {
  ResultFilterCategory,
  ResultFilterFacade,
  SearchFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SearchResultsToobarComponent } from './search-results-toolbar.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SearchResultsToobarComponent', () => {
  let fixture: ComponentFixture<SearchResultsToobarComponent>;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();

    const resultFilterFacadeStub = MockService(ResultFilterFacade, {
      selectedFilterCategories$: EMPTY,
    });

    const searchFacadeStub = MockService(SearchFacade, {
      totalResultsCount$: EMPTY,
      pageSize$: EMPTY,
    });

    const searchProviderFacadeStub = MockService(SearchProviderFacade, {
      selectedSearchProvider$: of(<any>{ searchAdapter: { resultsFilteringSupported: true } }),
    });

    TestBed.configureTestingModule({
      declarations: [SearchResultsToobarComponent],
      providers: [
        { provide: ResultFilterFacade, useFactory: () => resultFilterFacadeStub },
        { provide: SearchFacade, useFactory: () => searchFacadeStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();
  }));

  it('should create', () => {
    fixture = TestBed.createComponent(SearchResultsToobarComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should show results total count', () => {
    const searchFacade = TestBed.inject(SearchFacade);
    searchFacade.totalResultsCount$ = of(2);

    fixture = TestBed.createComponent(SearchResultsToobarComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.resultsTotalCount).toEqual(2);
  });

  it('should show sorting mode is disabled', () => {
    const searchFacade = TestBed.inject(SearchFacade);
    searchFacade.totalResultsCount$ = of(10);
    searchFacade.pageSize$ = of(5);

    fixture = TestBed.createComponent(SearchResultsToobarComponent);
    fixture.detectChanges();

    fixture.componentInstance.showSortingModeInfo$.subscribe((showSortingModeInfo) => {
      expect(showSortingModeInfo).toBeTrue();
    });
  });

  [
    { resultsFilteringSupported: false, sortingInfoTooltipKey: 'sortingDisabled' },
    { resultsFilteringSupported: true, sortingInfoTooltipKey: 'sortingDisabledWithDetails' },
  ].forEach(({ resultsFilteringSupported, sortingInfoTooltipKey }) => {
    it(`should show sorting info tooltip key as ${sortingInfoTooltipKey} when resultsFilteringSupported is set on ${resultsFilteringSupported}`, () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ searchAdapter: { resultsFilteringSupported } });

      fixture = TestBed.createComponent(SearchResultsToobarComponent);
      fixture.detectChanges();

      fixture.componentInstance.sortingInfoTooltipKey$.subscribe((tooltipKey) => {
        expect(tooltipKey).toEqual(sortingInfoTooltipKey);
      });
    });
  });

  it('should show applied result filters', () => {
    const resultFilterFacade = TestBed.inject(ResultFilterFacade);
    resultFilterFacade.selectedFilterCategories$ = of([
      { filterKey: 'manufacturerName', filterTitle: 'Manufacturer', filterItems: ['manufacturer1'] },
      { filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] },
    ]);

    fixture = TestBed.createComponent(SearchResultsToobarComponent);
    fixture.detectChanges();

    fixture.componentInstance.showAppliedResultFilters$.subscribe((showAppliedResultFilters) => {
      expect(showAppliedResultFilters).toBeTrue();
    });
  });

  it('should set applied result filter categories', () => {
    const resultFilterFacade = TestBed.inject(ResultFilterFacade);
    resultFilterFacade.selectedFilterCategories$ = of([
      { filterKey: 'manufacturerName', filterTitle: 'Manufacturer', filterItems: ['manufacturer1'] },
      { filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] },
    ]);

    fixture = TestBed.createComponent(SearchResultsToobarComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.appliedResultFilters).toEqual([
      {
        filterKey: 'productClass',
        id: '2',
        filterText: 'cable',
      },
      {
        filterKey: 'manufacturerName',
        id: '1',
        filterText: 'manufacturer1',
      },
    ]);
  });

  it('should clear the selected filter', () => {
    const resultFilterFacade = TestBed.inject(ResultFilterFacade);
    resultFilterFacade.selectedFilterCategories$ = of([
      { filterKey: 'manufacturerName', filterTitle: 'Manufacturer', filterItems: ['manufacturer1', 'manufacturer2'] },
    ] as ResultFilterCategory[]);

    const spyFilters = jest.spyOn(resultFilterFacade, 'clearSelectedFilter');
    fixture = TestBed.createComponent(SearchResultsToobarComponent);
    fixture.detectChanges();

    fixture.componentInstance.onFilterSelected('1');

    expect(spyFilters).toHaveBeenCalled;
  });

  it('should clear all the filters', () => {
    const resultFilterFacade = TestBed.inject(ResultFilterFacade);
    resultFilterFacade.selectedFilterCategories$ = of([
      { filterKey: 'manufacturerName', filterTitle: 'Manufacturer', filterItems: ['manufacturer1', 'manufacturer2'] },
    ]);

    const spy = jest.spyOn(resultFilterFacade, 'clearFiltersApplied');
    fixture = TestBed.createComponent(SearchResultsToobarComponent);
    fixture.detectChanges();

    fixture.componentInstance.onClearAllFilters();

    expect(spy).toHaveBeenCalled;
  });
});
