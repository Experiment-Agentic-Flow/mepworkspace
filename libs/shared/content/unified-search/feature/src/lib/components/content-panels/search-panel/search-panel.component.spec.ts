import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchPanelComponent } from './search-panel.component';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { of, EMPTY } from 'rxjs';
import { SearchProviderFacade, SearchFacade } from '@hcworkspace/shared/content/unified-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { ISearchPanelComponent } from '@hcworkspace/shared/content/unified-search/ui';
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
    } as ISearchPanelComponent;
  };
  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();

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
      searchTerm$: EMPTY,
      searchResults$: EMPTY,
    });

    TestBed.configureTestingModule({
      declarations: [SearchPanelComponent, ContentHostDirective],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: SearchFacade, useFactory: () => searchFacadeStub },
        provideZoneChangeDetection(),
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
    componentCreatorService.loadComponent = jest.fn().mockName('loadComponent').mockReturnValue(EMPTY);

    component.ngOnInit();

    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      expect.any(ContentHostDirective),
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
  });

  describe('Search Bar Component Outputs', () => {
    it('should report updates to the search term', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.updateSearchTerm = jest.fn().mockName('updateSearchTerm');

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
      jest.spyOn(searchProviderFacade, 'selectSearchProvider');
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      mockComponent.searchProviderChanged.emit('2');

      expect(searchProviderFacade.selectSearchProvider).toHaveBeenCalledWith('2');
    });

    it('should remember the last used provider when searchProviderChange if rememberLastUsedProvider option is true', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      searchProviderFacade.searchProviders$ = of(<any>[
        { id: '1', key: 'provider1' },
        { id: '2', key: 'provider2' },
      ]);
      jest.spyOn(searchProviderFacade, 'selectSearchProvider');
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.options.rememberLastUsedProvider = true;

      component.ngOnInit();
      component.options.lastUsedProviderLocalStorageKey = 'testKey';

      mockComponent.searchProviderChanged.emit('2');

      expect(searchProviderFacade.selectSearchProvider).toHaveBeenCalledWith('2');
      expect(setItemSpy).toHaveBeenCalledWith('testKey', 'provider2');
    });

    it('should set localstorage key to empty string if the last used provider is not found', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      searchProviderFacade.searchProviders$ = of(<any>[
        { id: '1', key: 'provider1' },
        { id: '2', key: 'provider2' },
      ]);
      jest.spyOn(searchProviderFacade, 'selectSearchProvider');
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.options.rememberLastUsedProvider = true;

      component.ngOnInit();
      component.options.lastUsedProviderLocalStorageKey = 'testKey';

      mockComponent.searchProviderChanged.emit('3');

      expect(searchProviderFacade.selectSearchProvider).toHaveBeenCalledWith('3');
      expect(setItemSpy).toHaveBeenCalledWith('testKey', '');
    });

    it('should clear the search term when the user clicks clear', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.updateSearchTerm = jest.fn().mockName('updateSearchTerm');

      const mockComponent = getMockSearchComponent();

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      mockComponent.clearSearch.emit();

      expect(searchFacade.updateSearchTerm).toHaveBeenCalledWith('');
    });
  });

  describe('Preconfigured Search', () => {
    it('should automatically start a search when an initial search term was specified', () => {
      const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      const mockComponent = getMockSearchComponent();
      componentCreatorService.loadComponent = jest.fn().mockName('loadComponent').mockReturnValue(of(mockComponent));

      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.updateSearchTerm = jest.fn().mockName('updateSearchTerm');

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
      searchFacade.updateSearchTerm = jest.fn().mockName('updateSearchTerm');

      const mockComponent = getMockSearchComponent();
      componentCreatorService.loadComponent = jest.fn().mockName('loadComponent').mockReturnValue(of(mockComponent));

      const testFixture = TestBed.createComponent(SearchPanelComponent);
      component = testFixture.componentInstance;

      // Act
      testFixture.detectChanges();

      // Assert
      expect(searchFacade.updateSearchTerm).not.toHaveBeenCalled();
    });
  });
});
