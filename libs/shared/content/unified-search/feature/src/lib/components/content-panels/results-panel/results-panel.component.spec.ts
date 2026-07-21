import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  SearchFacade,
  SearchFilterCategory,
  SearchFilterFacade,
  SearchProviderFacade,
  ResultFilterFacade,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { ISearchResultsPanelComponent } from '@hcworkspace/shared/content/unified-search/ui';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ResultsPanelComponent } from './results-panel.component';
import { ContentSearchProvider } from 'libs/shared/content/unified-search/data-access/src/lib/models/content-search-provider';

describe('ResultsPanelComponent', () => {
  let resultsComponentMock: ISearchResultsPanelComponent;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();

    resultsComponentMock = {
      config: { enableNothingToSearchForImage: false, enableSelectedItemHasNoResultsImage: false },
      selectedItems: [],
      setPagedSearchResults: (results: any[], pageNumber: number, totalCount: number) => {},
      setSearchResults: (results: any[]) => {},
      clearSearchResults: () => {},
      setDetails: (details: any[]) => {},
      paginationMode: 'client',
      pageSize: undefined,
      pageChanged: new EventEmitter(),
      selectedItemsChanged: new EventEmitter(),
      componentBusyChange: new EventEmitter(),
      rowDblClicked: new EventEmitter(),
      detailsExpanded: new EventEmitter(),
      enableColumnFilter: false,
      enableMultiSelect: false,
      showBeginYourSearchImage: true,
      showNothingToSearchForImage: false,
      showSelectedItemHasNoResultsImage: false,
      filterCategories: [],
      selectedFilterCategories: [],
      resultFilterCategoriesLoading: false,
      resultFiltersApplied: new EventEmitter(),
      sortingMode: 'none',
    };

    const componentCreatorServiceStub = MockService(ComponentCreatorService, {
      loadComponent() {
        return EMPTY;
      },
    });

    const searchProviderFacadeStub = MockService(SearchProviderFacade, {
      selectedSearchProvider$: EMPTY,
    });

    const searchFacadeStub = MockService(SearchFacade, {
      updateSearchTerm() {},
      isSearching$: of(false),
      pageSize$: of(0),
      pageNumber$: of(0),
      totalResultsCount$: of(0),
      searchResults$: of([]),
      searchResultsCleared$: of(false),
      selectedSearchResults$: of({} as any),
      searchFailed$: of(false),
      resultDetails$: of([]),
      updatePageSize() {},
      loadResultDetails() {},
    });

    const searchFilterFacadeStub = MockService(SearchFilterFacade, {
      filterCategories$: EMPTY,
      isLoadingfilters$: EMPTY,
      selectedFilterCategories$: EMPTY,
    });

    const resultFilterFacadeStub = MockService(ResultFilterFacade, {
      filterCategories$: EMPTY,
      selectedFilterCategories$: EMPTY,
      isResultFiltersLoading$: EMPTY,
      resultFiltersApplied() {},
    });

    TestBed.configureTestingModule({
      declarations: [ResultsPanelComponent, ContentHostDirective, MockDirective(SpinnerDirective)],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: SearchFilterFacade, useFactory: () => searchFilterFacadeStub },
        { provide: SearchFacade, useFactory: () => searchFacadeStub },
        { provide: ResultFilterFacade, useFactory: () => resultFilterFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(ResultsPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should load the search results component for the currently selected provider', () => {
    const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
    searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

    const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jest
      .fn()
      .mockName('loadComponent')
      .mockReturnValue(of(resultsComponentMock));

    const fixture = TestBed.createComponent(ResultsPanelComponent);
    fixture.detectChanges();

    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      expect.any(ContentHostDirective),
      '1',
      'searchResults'
    );
  });

  describe('Busy spinner', () => {
    it('should display a busy spinner whilst searching', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ searchAdapter: {} });

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.isSearching$ = of(true);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      const busy = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(busy.mepSpinner).toBeTruthy();
    });

    it('should not display a busy spinner whilst not searching', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ searchAdapter: {} });

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.isSearching$ = of(false);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      const busy = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(busy.mepSpinner).toBeFalsy();
    });
  });

  describe('Results Component Inputs', () => {
    describe('Search results', () => {
      it('should clear the search results in the results component when results have been cleared in state', () => {
        const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

        const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
        searchFacade.searchResults$ = of([]);
        searchFacade.searchResultsCleared$ = of(true);

        resultsComponentMock.clearSearchResults = jest.fn().mockName('clearSearchResults');

        const componentCreatorService = TestBed.inject(ComponentCreatorService);
        componentCreatorService.loadComponent = () => of(resultsComponentMock);

        const fixture = TestBed.createComponent(ResultsPanelComponent);
        fixture.detectChanges();

        expect(resultsComponentMock.clearSearchResults).toHaveBeenCalledOnce();
      });

      it('should set non paged search results when configured with client side paging and results are available', () => {
        const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        searchProviderFacade.selectedSearchProvider$ = of(<any>{
          id: '1',
          searchAdapter: { paginationMode: 'client' },
        });

        const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
        searchFacade.searchResults$ = of([]);
        searchFacade.pageNumber$ = of(1);
        searchFacade.totalResultsCount$ = of(1);

        resultsComponentMock.setSearchResults = jest.fn().mockName('setSearchResults');

        const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
        componentCreatorService.loadComponent = () => of(resultsComponentMock);

        const fixture = TestBed.createComponent(ResultsPanelComponent);
        fixture.detectChanges();

        expect(resultsComponentMock.setSearchResults).toHaveBeenCalledWith([]);
      });

      it('should set paged search results when configured with server side paging and results are available', () => {
        const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        searchProviderFacade.selectedSearchProvider$ = of(<any>{
          id: '1',
          searchAdapter: { paginationMode: 'server' },
        });

        const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
        searchFacade.searchResults$ = of([]);
        searchFacade.totalResultsCount$ = of(9);
        searchFacade.pageNumber$ = of(1);

        resultsComponentMock.setPagedSearchResults = jest.fn().mockName('setPagedSearchResults');

        const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
        componentCreatorService.loadComponent = () => of(resultsComponentMock);

        const fixture = TestBed.createComponent(ResultsPanelComponent);
        fixture.detectChanges();

        expect(resultsComponentMock.setPagedSearchResults).toHaveBeenCalledWith([], 1, 9);
      });
    });

    [true, false].forEach((testCase) => {
      it('should set showDataLoadError based on search status', () => {
        const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        searchProviderFacade.selectedSearchProvider$ = of(<ContentSearchProvider>{
          id: '1',
          searchAdapter: { paginationMode: 'client' },
        });

        const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
        searchFacade.searchResults$ = of([]);
        searchFacade.pageNumber$ = of(1);
        searchFacade.totalResultsCount$ = of(1);
        searchFacade.searchFailed$ = of(testCase);

        const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
        componentCreatorService.loadComponent = () => of(resultsComponentMock);

        const fixture = TestBed.createComponent(ResultsPanelComponent);
        fixture.detectChanges();

        expect(resultsComponentMock.showDataLoadError).toEqual(testCase);
      });
    });

    it('should set the pagination mode', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
      });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.paginationMode).toBeDefined();
      expect(resultsComponentMock.paginationMode).toEqual('client');
    });

    it('should set enableColumnFilter based on the configured options', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: '' },
      });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.componentInstance.options.enableColumnFilter = true;
      fixture.detectChanges();

      expect(resultsComponentMock.enableColumnFilter).toBeTruthy();
    });

    it('should stop subscriptions after the panel is destroyed', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
      });

      const resultsSource = new BehaviorSubject([]);
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.searchResults$ = of([]);
      searchFacade.totalResultsCount$ = of(0);
      searchFacade.pageNumber$ = of(1);
      searchFacade.searchResults$ = resultsSource.asObservable();

      resultsComponentMock.setSearchResults = jest.fn().mockName('setSearchResults');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsSource.next([{ id: '1' }]);
      fixture.destroy();
      resultsSource.next([{ id: '2' }]);

      expect(resultsComponentMock.setSearchResults).toHaveBeenCalledWith([{ id: '1' }]);
    });

    it('should update state and the component with the page size from the configured options', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
      });

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.pageSize$ = of(0);
      jest.spyOn(searchFacade, 'updatePageSize');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.componentInstance.options.enableColumnFilter = true;
      fixture.componentInstance.options.pageSize = 2;
      fixture.detectChanges();

      expect(searchFacade.updatePageSize).toHaveBeenCalledWith(2);
      expect(resultsComponentMock.pageSize).toEqual(2);
    });

    it('should set the pagesize from state', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
      });

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.pageSize$ = of(10);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.componentInstance.options.pageSize = null;
      fixture.detectChanges();

      expect(resultsComponentMock.pageSize).toEqual(10);
    });

    it('should set selected search result keys', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
      });

      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of([{ id: '1' }]);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.selectedItems).toEqual([{ id: '1' }]);
    });

    it('should emit an event with the selected search result item when multi select is disabled', () => {
      const providerKey = 'key';
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
        key: providerKey,
      });

      const selectedSearchItem = { id: '1' };
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of([selectedSearchItem]);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      const component = fixture.componentInstance;
      component.itemSelected.emit = jest.fn().mockName('emit');

      fixture.detectChanges();

      expect(component.itemSelected.emit).toHaveBeenCalledWith({
        actionKey: 'selectedItem',
        args: { data: selectedSearchItem, providerKey: providerKey },
      });
    });

    it('should not emit an event with the selected search result item when multi select is enabled', () => {
      const providerKey = 'key';
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
        key: providerKey,
      });

      const selectedSearchItem = { id: '1' };
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of([selectedSearchItem]);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.componentInstance.options.enableMultiSelect = true;
      const component = fixture.componentInstance;
      component.itemSelected.emit = jest.fn().mockName('emit');

      fixture.detectChanges();

      expect(component.itemSelected.emit).not.toHaveBeenCalled();
    });

    it('should not show begin your search image when the search triggered', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
      });

      const searchSubject = new BehaviorSubject(false);
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.isSearching$ = searchSubject.asObservable();

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      searchSubject.next(true);
      fixture.detectChanges();

      expect(resultsComponentMock.showBeginYourSearchImage).toBeFalsy();
    });

    it('should show begin your search image when there is no search has been performed yet', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
      });

      const searchSubject = new BehaviorSubject(false);
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.isSearching$ = searchSubject.asObservable();

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.showBeginYourSearchImage).toBeTruthy();
    });

    it('should set sorting mode to multiple when the number of total search results is less or equal than the page size number', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
      });

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.searchResults$ = of([{ id: '1' }, { id: '2' }]);
      searchFacade.totalResultsCount$ = of(2);
      searchFacade.pageSize$ = of(100);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.sortingMode).toEqual('multiple');
    });

    [
      { paginationMode: 'client', sortingMode: 'single' },
      { paginationMode: 'server', sortingMode: 'none' },
    ].forEach(({ paginationMode, sortingMode }) => {
      it(`should set sorting mode to ${sortingMode} when the number of total search results is greater than the page size number and the paginationMode is set to ${paginationMode}`, () => {
        const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        searchProviderFacade.selectedSearchProvider$ = of(<any>{
          id: '1',
          searchAdapter: { paginationMode: paginationMode },
        });

        const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
        searchFacade.searchResults$ = of([{ id: '1' }, { id: '2' }]);
        searchFacade.totalResultsCount$ = of(2);
        searchFacade.pageSize$ = of(1);

        const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
        componentCreatorService.loadComponent = () => of(resultsComponentMock);

        const fixture = TestBed.createComponent(ResultsPanelComponent);
        fixture.detectChanges();

        expect(resultsComponentMock.sortingMode).toEqual(sortingMode);
      });
    });

    it('should set result details', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.resultDetails$ = of([{ id: '1', items: [{ id: '1', productName: 'name' }] }]);

      resultsComponentMock.setDetails = jest.fn().mockName('setDetails');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.setDetails).toHaveBeenCalledWith([
        { id: '1', items: [{ id: '1', productName: 'name' }] },
      ]);
    });
  });

  describe('Results Component Outputs', () => {
    it('should load paged results when server side paging is configured', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'server' },
      });

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.searchResults$ = of([]);
      searchFacade.updatePageNumber = jest.fn().mockName('gotoPage');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsComponentMock.pageChanged.emit({ pageNumber: 1, pageSize: 1 });

      expect(searchFacade.updatePageNumber).toHaveBeenCalledWith(1, 1);
    });

    it('should NOT load paged results when client side paging is configured', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
      });

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.searchResults$ = of([]);
      searchFacade.updatePageNumber = jest.fn().mockName('gotoPage');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsComponentMock.pageChanged.emit({ pageNumber: 1, pageSize: 1 });

      expect(searchFacade.updatePageNumber).not.toHaveBeenCalled();
    });

    it('should report which search results have been selected', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.searchResults$ = of([]);
      searchFacade.updateSelectedSearchResults = jest.fn().mockName('updateSelectedSearchResults');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsComponentMock.selectedItemsChanged.emit([{ id: 'key-1' }, { id: 'key-2' }]);

      expect(searchFacade.updateSelectedSearchResults).toHaveBeenCalledWith([{ id: 'key-1' }, { id: 'key-2' }]);
    });

    it('should emit that an item has been double clicked', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();
      const itemDblClickedSpy = jest.spyOn(fixture.componentInstance.itemRowDblClicked, 'emit');

      resultsComponentMock.rowDblClicked.emit();

      expect(itemDblClickedSpy).toHaveBeenCalled();
    });

    it('should apply filter categories when results filter is applied', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const resultFilterFacade = TestBed.inject(ResultFilterFacade) as ResultFilterFacade;
      resultFilterFacade.resultFiltersApplied = jest.fn().mockName('resultFiltersApplied');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();
      const filterCategories = [{ filterKey: 'key-1', filterTitle: 'categories', filterItems: [] }];

      resultsComponentMock.resultFiltersApplied.emit(filterCategories);

      expect(resultFilterFacade.resultFiltersApplied).toHaveBeenCalledWith(filterCategories);
    });

    it('should display a busy spinner if component is busy', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ searchAdapter: {} });

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.isSearching$ = of(false);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      resultsComponentMock.componentBusyChange = new EventEmitter();
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsComponentMock.componentBusyChange.emit(true);
      fixture.detectChanges();

      expect(fixture.componentInstance.isComponentBusy).toBeTruthy();

      // Dont know why is not getting success.
      // const busy = fixture.debugElement.query(By.directive(BusyDirective)).injector.get(BusyDirective);

      // expect(busy.mepBusy).toBeTruthy();
    });

    it('should not display a busy spinner when component is not busy', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ searchAdapter: {} });

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.isSearching$ = of(false);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      resultsComponentMock.componentBusyChange = new EventEmitter();
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.componentInstance.isComponentBusy = true;
      fixture.detectChanges();

      resultsComponentMock.componentBusyChange.emit(false);
      fixture.detectChanges();

      expect(fixture.componentInstance.isComponentBusy).toBeFalsy();
      // const busy = fixture.debugElement.query(By.directive(BusyDirective)).injector.get(BusyDirective);

      // expect(busy.mepBusy).toBeFalsy();
    });

    it('should emit that an item has been expanded', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      const loadResultDetailsSpy = jest.spyOn(searchFacade, 'loadResultDetails');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsComponentMock.detailsExpanded.emit('id');

      expect(loadResultDetailsSpy).toHaveBeenCalled();
    });
  });

  describe('Stop streams on provider change', () => {
    it('should not set the paged results when provider has been changed', () => {
      const pageNumberSubject = new BehaviorSubject(1);
      const selectedSearchProviderSubject = new BehaviorSubject(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'server' },
      });
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = selectedSearchProviderSubject.asObservable();

      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.pageNumber$ = pageNumberSubject.asObservable();
      searchFacade.totalResultsCount$ = of(100);
      searchFacade.searchResults$ = of([{ id: '1' }]);

      jest.spyOn(resultsComponentMock, 'setPagedSearchResults');
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const loadComponentSpyOn = jest.spyOn(componentCreatorService, 'loadComponent');
      loadComponentSpyOn.mockReturnValue(of(resultsComponentMock));

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      loadComponentSpyOn.mockReturnValue(EMPTY);
      selectedSearchProviderSubject.next(<any>{
        id: '2',
        searchAdapter: { paginationMode: 'server' },
      });
      pageNumberSubject.next(2);

      expect(resultsComponentMock.setPagedSearchResults).toHaveBeenCalledTimes(1);
    });

    it('should not set the search results when provider has been changed', () => {
      const searchResultsSubject = new BehaviorSubject([{ id: '1' }]);
      const selectedSearchProviderSubject = new BehaviorSubject(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
      });
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = selectedSearchProviderSubject.asObservable();

      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.pageNumber$ = of(1);
      searchFacade.totalResultsCount$ = of(100);
      searchFacade.searchResults$ = searchResultsSubject.asObservable();

      jest.spyOn(resultsComponentMock, 'setSearchResults');
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const loadComponentSpyOn = jest.spyOn(componentCreatorService, 'loadComponent');
      loadComponentSpyOn.mockReturnValue(of(resultsComponentMock));

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      loadComponentSpyOn.mockReturnValue(EMPTY);
      selectedSearchProviderSubject.next(<any>{
        id: '2',
        searchAdapter: { paginationMode: 'client' },
      });
      searchResultsSubject.next([{ id: '1' }, { id: '2' }]);

      expect(resultsComponentMock.setSearchResults).toHaveBeenCalledTimes(1);
    });

    it('should not set the selected search results when provider has been changed', () => {
      const selectedSearchResultsSubject = new BehaviorSubject([{ id: '1' }]);
      const selectedSearchProviderSubject = new BehaviorSubject(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
      });
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = selectedSearchProviderSubject.asObservable();

      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = selectedSearchResultsSubject.asObservable();

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const loadComponentSpyOn = jest.spyOn(componentCreatorService, 'loadComponent');
      loadComponentSpyOn.mockReturnValue(of(resultsComponentMock));

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      loadComponentSpyOn.mockReturnValue(EMPTY);
      selectedSearchProviderSubject.next(<any>{
        id: '2',
        searchAdapter: { paginationMode: 'client' },
      });
      selectedSearchResultsSubject.next([{ id: '1' }, { id: '2' }]);

      expect(resultsComponentMock.selectedItems).toEqual([{ id: '1' }]);
    });
  });

  describe('Results Component, searchResults$ sets showSelectedItemHasNoResultsImage', () => {
    const testCases: {
      enableSelectedItemHasNoResultsImage: boolean;
      searchResults: { id: '1' }[];
      filterCategoryHasBeenSelected: boolean;
      showSelectedItemHasNoResultsImage: boolean;
    }[] = [
      {
        enableSelectedItemHasNoResultsImage: true,
        searchResults: undefined,
        filterCategoryHasBeenSelected: false,
        showSelectedItemHasNoResultsImage: false,
      },
      {
        enableSelectedItemHasNoResultsImage: true,
        searchResults: undefined,
        filterCategoryHasBeenSelected: true,
        showSelectedItemHasNoResultsImage: true,
      },
      {
        enableSelectedItemHasNoResultsImage: true,
        searchResults: [],
        filterCategoryHasBeenSelected: true,
        showSelectedItemHasNoResultsImage: true,
      },
      {
        enableSelectedItemHasNoResultsImage: false,
        searchResults: [],
        filterCategoryHasBeenSelected: true,
        showSelectedItemHasNoResultsImage: false,
      },
      {
        enableSelectedItemHasNoResultsImage: true,
        searchResults: [{ id: '1' }],
        filterCategoryHasBeenSelected: true,
        showSelectedItemHasNoResultsImage: false,
      },
    ];

    testCases.forEach((testCase) => {
      it('should set showSelectedItemHasNoResultsImage', () => {
        const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        searchProviderFacade.selectedSearchProvider$ = of(<any>{
          id: '1',
          searchAdapter: { paginationMode: 'client' },
        });

        const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
        searchFacade.searchResults$ = of(testCase.searchResults);
        searchFacade.pageNumber$ = of(1);
        searchFacade.totalResultsCount$ = of(1);

        resultsComponentMock.showSelectedItemHasNoResultsImage = false;

        const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
        componentCreatorService.loadComponent = () => of(resultsComponentMock);
        resultsComponentMock.config.enableSelectedItemHasNoResultsImage = testCase.enableSelectedItemHasNoResultsImage;

        const fixture = TestBed.createComponent(ResultsPanelComponent);
        fixture.componentInstance.filterCategoryHasBeenSelected = testCase.filterCategoryHasBeenSelected;

        fixture.detectChanges();

        expect(resultsComponentMock.showSelectedItemHasNoResultsImage).toBe(testCase.showSelectedItemHasNoResultsImage);
      });
    });
  });

  describe('Results Component, searchFilterFacade: filterCategories$ and isLoadingfilters$ sets showNothingToSearchForImage', () => {
    const testCases: {
      enableNothingToSearchForImage: boolean;
      filterCategories: SearchFilterCategory[];
      isLoading: boolean;
      showNothingToSearchForImage: boolean;
    }[] = [
      {
        enableNothingToSearchForImage: true,
        filterCategories: undefined,
        isLoading: false,
        showNothingToSearchForImage: false,
      },
      {
        enableNothingToSearchForImage: true,
        filterCategories: [],
        isLoading: false,
        showNothingToSearchForImage: true,
      },
      {
        enableNothingToSearchForImage: false,
        filterCategories: [],
        isLoading: false,
        showNothingToSearchForImage: false,
      },
      {
        enableNothingToSearchForImage: true,
        filterCategories: [],
        isLoading: true,
        showNothingToSearchForImage: false,
      },
      {
        enableNothingToSearchForImage: true,
        filterCategories: [{ id: '1' } as SearchFilterCategory],
        isLoading: false,
        showNothingToSearchForImage: false,
      },
    ];

    testCases.forEach((testCase) => {
      it('should set setShowNothingToSearchForImage', () => {
        const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

        const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
        searchFacade.searchResults$ = of([]);

        const searchFilterFacade = TestBed.inject(SearchFilterFacade) as SearchFilterFacade;
        searchFilterFacade.filterCategories$ = of(testCase.filterCategories);
        searchFilterFacade.isLoadingfilters$ = of(testCase.isLoading);

        const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

        componentCreatorService.loadComponent = () => of(resultsComponentMock);

        const fixture = TestBed.createComponent(ResultsPanelComponent);
        resultsComponentMock.showNothingToSearchForImage = false;
        resultsComponentMock.config.enableNothingToSearchForImage = testCase.enableNothingToSearchForImage;

        fixture.detectChanges();
        expect(resultsComponentMock.showNothingToSearchForImage).toBe(testCase.showNothingToSearchForImage);
      });
    });
  });

  describe('searchFilterFacade: selectedFilterCategories$ sets filterCategoryHasBeenSelected', () => {
    const testCases: {
      selectedFilterCategories: SearchFilterCategory[];
      enableSelectedItemHasNoResultsImage: boolean;
      filterCategoryHasBeenSelected: boolean;
    }[] = [
      {
        enableSelectedItemHasNoResultsImage: true,
        selectedFilterCategories: undefined,
        filterCategoryHasBeenSelected: false,
      },
      {
        enableSelectedItemHasNoResultsImage: true,
        selectedFilterCategories: [],
        filterCategoryHasBeenSelected: false,
      },
      {
        enableSelectedItemHasNoResultsImage: true,
        selectedFilterCategories: [{ hasChildren: true } as SearchFilterCategory],
        filterCategoryHasBeenSelected: false,
      },
      {
        enableSelectedItemHasNoResultsImage: true,
        selectedFilterCategories: [{ hasChildren: false } as SearchFilterCategory],
        filterCategoryHasBeenSelected: true,
      },
      {
        enableSelectedItemHasNoResultsImage: false,
        selectedFilterCategories: [{ hasChildren: false } as SearchFilterCategory],
        filterCategoryHasBeenSelected: false,
      },
    ];

    testCases.forEach((testCase) => {
      it('should set filterCategoryHasBeenSelected', () => {
        const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

        const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
        searchFacade.searchResults$ = of([]);

        const searchFilterFacade = TestBed.inject(SearchFilterFacade) as SearchFilterFacade;
        searchFilterFacade.selectedFilterCategories$ = of(testCase.selectedFilterCategories);

        const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

        componentCreatorService.loadComponent = () => of(resultsComponentMock);

        const fixture = TestBed.createComponent(ResultsPanelComponent);
        fixture.componentInstance.filterCategoryHasBeenSelected = false;
        resultsComponentMock.config.enableSelectedItemHasNoResultsImage = testCase.enableSelectedItemHasNoResultsImage;
        fixture.detectChanges();
        expect(fixture.componentInstance.filterCategoryHasBeenSelected).toBe(testCase.filterCategoryHasBeenSelected);
      });
    });
  });

  // Add tests for resultFilterFacade properties
  describe('Result Filter Facade', () => {
    let searchProviderFacade: SearchProviderFacade;
    let resultFilterFacade: ResultFilterFacade;
    let componentCreatorService: ComponentCreatorService;

    beforeEach(() => {
      searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      resultFilterFacade = TestBed.inject(ResultFilterFacade);

      componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);
    });

    it('should set filterCategories on the component from resultFilterFacade and set to isSelected if also appears in the selectedFilterCategories list of items', () => {
      const mockFilterCategories = [
        { filterKey: '1', filterTitle: 'Category 1', filterItems: ['a', 'b', 'c'] },
        { filterKey: '2', filterTitle: 'Category 2', filterItems: ['a', 'b', 'c'] },
        { filterKey: '3', filterTitle: 'Category 3', filterItems: ['a', 'b', 'c'] },
      ];

      const mockSelectedFilterCategories = [
        { id: '1', filterTitle: 'Category 1', filterItems: ['b'] },
        { id: '3', filterTitle: 'Category 3', filterItems: ['a'] },
      ];

      const expectedResult = [
        {
          filterKey: '1',
          filterTitle: 'Category 1',
          filterItems: [
            { description: 'a', isSelected: false },
            { description: 'b', isSelected: true },
            { description: 'c', isSelected: false },
          ],
        },
        {
          filterKey: '2',
          filterTitle: 'Category 2',
          filterItems: [
            { description: 'a', isSelected: false },
            { description: 'b', isSelected: false },
            { description: 'c', isSelected: false },
          ],
        },
        {
          filterKey: '3',
          filterTitle: 'Category 3',
          filterItems: [
            { description: 'a', isSelected: true },
            { description: 'b', isSelected: false },
            { description: 'c', isSelected: false },
          ],
        },
      ];

      resultFilterFacade.filterCategories$ = of(<any>mockFilterCategories);
      resultFilterFacade.selectedFilterCategories$ = of(<any>mockSelectedFilterCategories);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.filterCategories).toEqual(expectedResult);
    });

    it('should set selectedFilterCategories on the component from resultFilterFacade', () => {
      const mockSelectedFilterCategories = [{ id: '1', name: 'Category 1' }];

      resultFilterFacade.selectedFilterCategories$ = of(<any>mockSelectedFilterCategories);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.selectedFilterCategories).toEqual(mockSelectedFilterCategories);
    });

    it('should set resultFilterCategoriesLoading based on isResultFiltersLoading$ from resultFilterFacade', () => {
      resultFilterFacade.isResultFiltersLoading$ = of(true);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.resultFilterCategoriesLoading).toBe(true);
    });

    it('should update resultFilterCategoriesLoading when isResultFiltersLoading$ changes', () => {
      const isLoadingSubject = new BehaviorSubject<boolean>(true);
      resultFilterFacade.isResultFiltersLoading$ = isLoadingSubject.asObservable();

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.resultFilterCategoriesLoading).toBe(true);

      isLoadingSubject.next(false);
      fixture.detectChanges();

      expect(resultsComponentMock.resultFilterCategoriesLoading).toBe(false);
    });
  });
});
