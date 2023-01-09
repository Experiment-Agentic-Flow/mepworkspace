import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchPanelComponent } from './search-panel.component';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { of, EMPTY } from 'rxjs';
import { SearchProviderFacade, SearchFacade, ResultFilterFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { EventEmitter } from '@angular/core';
import { ISearchPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { MockService } from 'ng-mocks';

describe('SearchPanelComponent', () => {
  let component: SearchPanelComponent;
  let fixture: ComponentFixture<SearchPanelComponent>;

  const getMockSearchComponent = () => {
    return {
      searchTermChange: new EventEmitter<string>(),
      clearSearch: new EventEmitter<void>(),
      searchText: '',
      searchProviders: null,
      searchProviderChanged: new EventEmitter<string>(),
      resultFilterClicked: new EventEmitter<void>(),
    } as ISearchPanelComponent;
  };
  beforeEach(waitForAsync(() => {
    const componentCreatorServiceStub = MockService(ComponentCreatorService, {
      loadComponent() {
        return EMPTY;
      },
    });

    const searchProviderFacadeStub = MockService(SearchProviderFacade, {
      selectedSearchProvider$: EMPTY,
      searchProviders$: EMPTY,
      selectSearchProvider() {},
    });

    const searchFacadeStub = MockService(SearchFacade, {
      updateSearchTerm() {},
      cancelSearch() {},
      searchTerm$: EMPTY,
      searchResults$: EMPTY,
    });

    const resultsFilterFacadeStub = MockService(ResultFilterFacade, {
      isPanelOpen$: EMPTY,
      selectedFilterCategories$: EMPTY,
      openResultFilterPanel() {},
    });

    TestBed.configureTestingModule({
      declarations: [SearchPanelComponent, ContentHostDirective],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: SearchFacade, useFactory: () => searchFacadeStub },
        { provide: ResultFilterFacade, useFactory: () => resultsFilterFacadeStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load the search bar component for the currently selected provider', () => {
    const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
    searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });
    const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jasmine.createSpy('loadComponent').and.returnValue(EMPTY);

    component.ngOnInit();

    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      jasmine.any(ContentHostDirective),
      '1',
      'searchBar'
    );
  });

  describe('Search Bar Component Inputs', () => {
    it('should enable result filtering when updated search text is valid', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.searchTerm$ = of('Search Text');

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      expect(mockComponent.searchText).toEqual('Search Text');
      expect(mockComponent.isResultFilteringEnabled).toEqual(true);
    });

    it('should disable result filtering when updated search text is invalid', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.searchTerm$ = of('');

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      expect(mockComponent.searchText).toEqual('');
      expect(mockComponent.isResultFilteringEnabled).toEqual(false);
    });

    it('should load multiple providers to support search multiple providers content', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      searchProviderFacade.searchProviders$ = of(<any>[{ id: '1' }, { id: '2' }]);
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      expect(mockComponent.searchProviders).toEqual(<any>[{ id: '1' }, { id: '2' }]);
    });

    it('should show filter icon when there are search results and result filtering is supported', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { resultsFilteringSupported: true },
      });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.searchResults$ = of([{ id: '1' }]);

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      expect(mockComponent.isFilterIconVisible).toBeTruthy();
    });

    it('should hide filter icon when there are no search results and result filtering is supported', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { resultsFilteringSupported: true },
      });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.searchResults$ = of([]);

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      expect(mockComponent.isFilterIconVisible).toBeFalsy();
    });

    it('should hide filter icon when there are search results and result filtering is not supported', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { resultsFilteringSupported: false },
      });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.searchResults$ = of([{ id: '1' }]);

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      expect(mockComponent.isFilterIconVisible).toBeFalsy();
    });

    it('should hide filter icon when there are no search results and result filtering is not supported', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { resultsFilteringSupported: false },
      });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.searchResults$ = of([]);

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      expect(mockComponent.isFilterIconVisible).toBeFalsy();
    });

    it('should hightlight filter icon when result filter panel is open', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { resultsFilteringSupported: false },
      });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const resultsFilterFacade = TestBed.inject(ResultFilterFacade);
      resultsFilterFacade.isPanelOpen$ = of(true);

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      expect(mockComponent.isResultFilteringActive).toBeTruthy();
    });

    it('should set result filters applied when selected filter categories', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { resultsFilteringSupported: false },
      });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const resultsFilterFacade = TestBed.inject(ResultFilterFacade);
      resultsFilterFacade.selectedFilterCategories$ = of([
        {
          filterKey: 'productClass',
          filterTitle: 'Item Type',
          filterItems: ['cable'],
        },
      ]);

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      expect(mockComponent.isResultFilterApplied).toBeTruthy();
    });
  });

  describe('Search Bar Component Outputs', () => {
    it('should report updates to the search term', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.updateSearchTerm = jasmine.createSpy('updateSearchTerm');

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      mockComponent.searchTermChange.emit('search-term');

      expect(searchFacade.updateSearchTerm).toHaveBeenCalledWith('search-term');
    });

    it('should select the provider to search the content of the provider', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      searchProviderFacade.searchProviders$ = of(<any>[{ id: '1' }, { id: '2' }]);
      spyOn(searchProviderFacade, 'selectSearchProvider');
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      mockComponent.searchProviderChanged.emit('2');

      expect(searchProviderFacade.selectSearchProvider).toHaveBeenCalledWith('2');
    });

    it('should clear the search term when the user clicks clear', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.updateSearchTerm = jasmine.createSpy('updateSearchTerm');

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      mockComponent.clearSearch.emit();

      expect(searchFacade.updateSearchTerm).toHaveBeenCalledWith('');
    });

    it('should open result filter panel when filter icon is clicked', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const resultsFilterFacade = TestBed.inject(ResultFilterFacade);
      spyOn(resultsFilterFacade, 'openResultFilterPanel');

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      mockComponent.resultFilterClicked.emit();

      expect(resultsFilterFacade.openResultFilterPanel).toHaveBeenCalled();
    });
  });

  describe('Preconfigured Search', () => {
    it('should automatically start a search when an initial search term was specified', () => {
      const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      const mockComponent = getMockSearchComponent();
      componentCreatorService.loadComponent = jasmine.createSpy('loadComponent').and.returnValue(of(mockComponent));

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.updateSearchTerm = jasmine.createSpy('updateSearchTerm');

      const testFixture = TestBed.createComponent(SearchPanelComponent);
      component = testFixture.componentInstance;
      component.options.searchTerm = 'search-term';

      // Act
      testFixture.detectChanges();

      // Assert
      expect(searchFacade.updateSearchTerm).toHaveBeenCalledWith('search-term');
    });

    it('should NOT automatically start a search when a search term was not specified', () => {
      const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.updateSearchTerm = jasmine.createSpy('updateSearchTerm');

      const mockComponent = getMockSearchComponent();
      componentCreatorService.loadComponent = jasmine.createSpy('loadComponent').and.returnValue(of(mockComponent));

      const testFixture = TestBed.createComponent(SearchPanelComponent);
      component = testFixture.componentInstance;

      // Act
      testFixture.detectChanges();

      // Assert
      expect(searchFacade.updateSearchTerm).not.toHaveBeenCalled();
    });
  });
});
