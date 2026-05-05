import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  ResultFilterEffects,
  ResultFilterFacade,
  ScopedStore,
  ScopeService,
  SearchAdapterRegistryService,
  SearchEffects,
  SearchFacade,
  SearchFilterEffects,
  SearchFilterFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { SearchInfographicComponent } from '@hcworkspace/shared/content/unified-search/ui';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ActionPanelComponent } from '../../components/content-panels/action-panel/action-panel.component';
import { BreadcrumbPanelComponent } from '../../components/content-panels/breadcrumb-panel/breadcrumb-panel.component';
import { FilterPanelComponent } from '../../components/content-panels/filter-panel/filter-panel.component';
import { ResultFilterPanelComponent } from '../../components/content-panels/result-filter-panel/result-filter-panel.component';
import { ResultsPanelComponent } from '../../components/content-panels/results-panel/results-panel.component';
import { SearchPanelComponent } from '../../components/content-panels/search-panel/search-panel.component';
import { ContentSearchOptions } from '../../models/content-search-options';
import { ContentSearchService } from '../../services/content-search.service';
import { EventPublisherService } from '../../services/event-publisher.service';
import { ContentSearchComponent } from './content-search.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { SearchResultsToobarComponent } from '../../components/content-panels/search-results-toolbar/search-results-toolbar.component';

describe('ContentSearchComponent', () => {
  let component: ContentSearchComponent;
  let fixture: ComponentFixture<ContentSearchComponent>;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();

    const eventPublisherServiceStub = {
      publishEvent() {},
      completeEventStreams() {},
    };

    const contentSearchServiceStub = MockService(ContentSearchService);

    const searchProviderFacadeStub = MockService(SearchProviderFacade, {
      selectedSearchProvider$: of(<any>{ searchAdapter: { filterCategoriesSupported: true } }),
      searchProviders$: EMPTY,
    });

    const searchFilterFacadeStub = MockService(SearchFilterFacade, {
      selectedFilterCategories$: of([]),
    });

    const featureFlagsApiStub = MockService(FeatureFlagsApi,{
      getFlagStatus: () => signal(false),
    });

    const searchFacadeStub = MockService(SearchFacade, {
      selectedSearchResults$: of([]),
      totalResultsCount$: of(),
    });

    const resultFilterFacadeStub = MockService(ResultFilterFacade, {
      isPanelOpen$: EMPTY,
      selectedFilterCategories$: EMPTY,
    });

    const scopedStoreStub = MockService(ScopedStore);
    const scopeServiceStub = MockService(ScopeService);
    const searchEffectsStub = MockService(SearchEffects);
    const filterEffectsStub = MockService(SearchFilterEffects);
    const resultFilterEffectsStub = MockService(ResultFilterEffects);
    const searchAdapterRegistryServiceStub = MockService(SearchAdapterRegistryService);

    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        ContentSearchComponent,
        MockComponent(SearchPanelComponent),
        MockComponent(FilterPanelComponent),
        MockComponent(ResultFilterPanelComponent),
        MockComponent(ResultsPanelComponent),
        MockComponent(ActionPanelComponent),
        MockComponent(BreadcrumbPanelComponent),
        MockComponent(SearchInfographicComponent),
        MockComponent(SearchResultsToobarComponent),
        MockDirective(SpinnerDirective),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    TestBed.overrideProvider(ContentSearchService, { useFactory: () => contentSearchServiceStub });
    TestBed.overrideProvider(EventPublisherService, { useFactory: () => eventPublisherServiceStub });
    TestBed.overrideProvider(SearchProviderFacade, { useFactory: () => searchProviderFacadeStub });
    TestBed.overrideProvider(SearchFilterFacade, { useFactory: () => searchFilterFacadeStub });
    TestBed.overrideProvider(SearchFacade, { useFactory: () => searchFacadeStub });
    TestBed.overrideProvider(ResultFilterFacade, { useFactory: () => resultFilterFacadeStub });
    TestBed.overrideProvider(ScopedStore, { useFactory: () => scopedStoreStub });
    TestBed.overrideProvider(ScopeService, { useFactory: () => scopeServiceStub });
    TestBed.overrideProvider(SearchEffects, { useFactory: () => searchEffectsStub });
    TestBed.overrideProvider(SearchFilterEffects, { useFactory: () => filterEffectsStub });
    TestBed.overrideProvider(ResultFilterEffects, { useFactory: () => resultFilterEffectsStub });
    TestBed.overrideProvider(FeatureFlagsApi, { useFactory: () => featureFlagsApiStub });
    TestBed.overrideProvider(SearchAdapterRegistryService, { useFactory: () => searchAdapterRegistryServiceStub });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContentSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set resultsFilterIcon.isVisible to false when newTopazResultsFilterEnabled is true', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => {
      if (arg === 'TruEst_DEV_FilterTopazResults') {
        return signal(true);
      }
      return signal(false);
    });
    const configuredOptions = new ContentSearchOptions();
    configuredOptions.actions.resultsFilterIcon.isVisible = true;
    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;
    component.options = configuredOptions;

    testFixture.detectChanges();

    expect(component.options.actions.resultsFilterIcon.isVisible).toBe(false);
  });

  it('should add feature scope for the current instance', () => {
    const scopeService = TestBed.inject(ScopeService);
    const searchEffects = TestBed.inject(SearchEffects);
    const filterEffects = TestBed.inject(SearchFilterEffects);
    const resultFilterEffects = TestBed.inject(ResultFilterEffects);
    scopeService.addFeatureScope = jest.fn().mockName('addFeatureScope');
    const testFixture = TestBed.createComponent(ContentSearchComponent);
    testFixture.detectChanges();

    expect(scopeService.addFeatureScope).toHaveBeenCalledWith([searchEffects, filterEffects, resultFilterEffects]);
  });

  it('should register the configured search providers including any default selected provider', () => {
    const contentSearchService = TestBed.inject(ContentSearchService);
    contentSearchService.addSearchProviders = jest.fn().mockName('addSearchProviders');

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;
    component.options.providers = <any>[{ providerKey: 'provider-key' }];
    component.options.selectedProviderKey = 'provider-key';
    testFixture.detectChanges();

    expect(contentSearchService.addSearchProviders).toHaveBeenCalledWith(
      <any>[{ providerKey: 'provider-key' }],
      'provider-key'
    );
  });

  it('should provide the content search service as an api back to the consumer via the searchReady event', () => {
    const contentSearchService = TestBed.inject(ContentSearchService);

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;
    let options;
    component.searchReady.subscribe((optionsWithApi) => (options = optionsWithApi));
    testFixture.detectChanges();

    expect(options.api).toEqual(contentSearchService);
  });

  describe('ngOninit', () => {
    it('should set the currentSliderWidth from local storage', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue('500');
      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      component.currentSliderWidth = '100';
      testFixture.detectChanges();

      component.ngOnInit();

      expect(component.currentSliderWidth).toEqual('500');
      expect(Storage.prototype.getItem).toHaveBeenCalledWith('mep-content-search-slider-width');
    });

    it('should set the currentSliderWidth to the default if not set in local storage', () => {
      jest.spyOn(localStorage, 'getItem').mockReturnValue(null);
      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      component.ngOnInit();

      expect(component.currentSliderWidth).toEqual('285');
      expect(localStorage.getItem).toHaveBeenCalledWith('mep-content-search-slider-width');
    });

    it('should load most recently used provider from local storage if rememberLastUsedProvider is true', () => {
      jest.spyOn(localStorage, 'getItem').mockReturnValue('provider-key');
      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      component.options.search.rememberLastUsedProvider = true;
      component.options.search.lastUsedProviderLocalStorageKey = 'local-storage-key';

      component.ngOnInit();

      expect(localStorage.getItem).toHaveBeenCalledWith('local-storage-key');
    });
  });

  describe('Search Panel', () => {
    it('should display the search panel when keyword search is supported by the current provider', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { keywordSearchSupported: true } });

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const searchPanelComponent = testFixture.debugElement.query(By.directive(SearchPanelComponent));
      expect(searchPanelComponent).not.toBe(null);
    });

    it('should NOT display the search panel when keyword search is not supported by the current provider', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { keywordSearchSupported: false } });

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const searchPanelComponent = testFixture.debugElement.query(By.directive(SearchPanelComponent));
      expect(searchPanelComponent).toBe(null);
    });

    it('should provide the search panel with the configured search options', () => {
      const configuredOptions = new ContentSearchOptions();
      configuredOptions.search.searchTerm = 'search-term';

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      component.options = configuredOptions;
      component.showSearchPanel$ = of(true);

      // Act
      testFixture.detectChanges();

      // Assert
      const panel = testFixture.debugElement
        .query(By.directive(SearchPanelComponent))
        .injector.get(SearchPanelComponent);

      expect(panel.options).toEqual(configuredOptions.search);
    });
  });

  describe('Filter Panel', () => {
    it('should display the filter panel when filter search is supported by the current provider and return result filter panel is closed', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const filterPanelComponent = testFixture.debugElement.query(By.directive(FilterPanelComponent));
      expect(filterPanelComponent).not.toBe(null);
    });

    it('should NOT display the filter panel when filter search is not supported', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: false } });

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const filterPanelComponent = testFixture.debugElement.query(By.directive(FilterPanelComponent));
      expect(filterPanelComponent).toBe(null);
    });
  });

  describe('Result Filter Panel', () => {
    it('should display the return result filter panel when result filter search is supported by the current provider and result filter panel is open', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ searchAdapter: { resultsFilteringSupported: true } });
      const resultsFilterFacade = TestBed.inject(ResultFilterFacade);
      resultsFilterFacade.isPanelOpen$ = of(true);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const resultsFilterPanelComponent = testFixture.debugElement.query(By.directive(ResultFilterPanelComponent));
      expect(resultsFilterPanelComponent).not.toBeNull();
    });

    it('should not display the return result filter panel when result filter panel is not open', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ searchAdapter: { resultsFilteringSupported: true } });
      const resultsFilterFacade = TestBed.inject(ResultFilterFacade);
      resultsFilterFacade.isPanelOpen$ = of(false);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const resultsFilterPanelComponent = testFixture.debugElement.query(By.directive(ResultFilterPanelComponent));
      expect(resultsFilterPanelComponent).toBeNull();
    });
  });

  describe('Search Toolbar', () => {
    it('should display the search toolbar when results list is not empty', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.totalResultsCount$ = of(2);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const searchResultsToobarComponent = testFixture.debugElement.query(
        By.directive(SearchResultsToobarComponent)
      );
      expect(searchResultsToobarComponent).not.toBeNull();
    });

    it('should not display the search toolbar when when results list is empty', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.totalResultsCount$ = of();

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const searchResultsToobarComponent = testFixture.debugElement.query(
        By.directive(SearchResultsToobarComponent)
      );
      expect(searchResultsToobarComponent).toBeNull();
    });
  });

  describe('Action Panel', () => {
    it('should display the actions panel', () => {
      const actionPanelComponent = fixture.debugElement
        .query(By.directive(ActionPanelComponent))
        .injector.get(ActionPanelComponent);

      expect(actionPanelComponent).not.toBe(null);
    });

    it('should provide the actions panel with the configured action options', () => {
      const configuredOptions = new ContentSearchOptions();
      configuredOptions.actions.addSearchItem = {
        text: 'add',
        isVisible: true,
        isTooltipVisible: false,
        tooltipEnabledText: '',
        tooltipDisabledText: '',
      };

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      component.options = configuredOptions;

      // Act
      testFixture.detectChanges();

      // Assert
      const actionPanelComponent = testFixture.debugElement
        .query(By.directive(ActionPanelComponent))
        .injector.get(ActionPanelComponent);
      expect(actionPanelComponent.options).toEqual(configuredOptions.actions);
    });

    it('should provide the actions panel with the configured action showSelectedItemsCount', () => {
      const configuredOptions = new ContentSearchOptions();
      configuredOptions.searchResults.enableMultiSelect = true;

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      component.options = configuredOptions;

      // Act
      testFixture.detectChanges();

      // Assert
      const actionPanelComponent = testFixture.debugElement
        .query(By.directive(ActionPanelComponent))
        .injector.get(ActionPanelComponent);
      expect(actionPanelComponent.showSelectedSearchResultsCount).toEqual(
        configuredOptions.searchResults.enableMultiSelect
      );
    });
  });

  describe('Search Results', () => {
    it('should provide the results panel with the configured search results options', () => {
      const configuredOptions = new ContentSearchOptions();
      configuredOptions.searchResults.pageSize = 100;

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      component.options = configuredOptions;

      // Act
      testFixture.detectChanges();

      // Assert
      const panel = testFixture.debugElement
        .query(By.directive(ResultsPanelComponent))
        .injector.get(ResultsPanelComponent);

      expect(panel.options).toEqual(configuredOptions.searchResults);
    });

    it('should publish an event with the selected search result item', () => {
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      eventService.publishEvent = jest.fn().mockName('publishEvent');
      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const panel = testFixture.debugElement
        .query(By.directive(ResultsPanelComponent))
        .injector.get(ResultsPanelComponent);
      const expectedData = { id: '1' };
      const actionKey = 'selectedItem';

      panel.itemSelected.emit({
        actionKey: actionKey,
        args: { providerKey: 'provider-key', data: expectedData },
      });

      expect(eventService.publishEvent).toHaveBeenCalledWith(actionKey, {
        providerKey: 'provider-key',
        data: expectedData,
      });
    });
  });

  describe('onAddItem', () => {
    it('should publish an event when click takeoff', () => {
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      eventService.publishEvent = jest.fn().mockName('publishEvent');

      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);

      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        key: 'provider-key',
        searchAdapter: { keywordSearchSupported: true },
      });

      const fixture = TestBed.createComponent(ContentSearchComponent);
      fixture.detectChanges();

      const searchActionPanelComponent = fixture.debugElement
        .query(By.directive(ActionPanelComponent))
        .injector.get(ActionPanelComponent);
      searchActionPanelComponent.addItem.emit();

      expect(eventService.publishEvent).toHaveBeenCalledWith('addSearchItems', {
        providerKey: 'provider-key',
        data: [{}],
        filterKey: null,
      });
    });

    it('should publish an event when item has been double clicked', () => {
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      eventService.publishEvent = jest.fn().mockName('publishEvent');

      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);

      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        key: 'provider-key',
        searchAdapter: { keywordSearchSupported: true },
      });

      const fixture = TestBed.createComponent(ContentSearchComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onRowDblClicked({});

      expect(eventService.publishEvent).toHaveBeenCalledWith('addSearchItems', {
        providerKey: 'provider-key',
        data: [{}],
        filterKey: null,
      });
    });

    it('should publish selected filter key with addSearchItems event when a category is selected', () => {
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      eventService.publishEvent = jest.fn().mockName('publishEvent');

      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);

      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        key: 'provider-key',
        searchAdapter: { keywordSearchSupported: true },
      });

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.selectedFilterCategories$ = of([{ filterKey: 'filter-1' }] as any);

      const fixture = TestBed.createComponent(ContentSearchComponent);
      fixture.detectChanges();

      const searchActionPanelComponent = fixture.debugElement
        .query(By.directive(ActionPanelComponent))
        .injector.get(ActionPanelComponent);
      searchActionPanelComponent.addItem.emit();

      expect(eventService.publishEvent).toHaveBeenCalledWith('addSearchItems', {
        providerKey: 'provider-key',
        data: [{}],
        filterKey: 'filter-1',
      });
    });
  });

  describe('onCreateItem', () => {
    it('should publish an event reporting the search result item that was selected to be created', () => {
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      eventService.publishEvent = jest.fn().mockName('publishEvent');
      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const actionPanelComponent = testFixture.debugElement
        .query(By.directive(ActionPanelComponent))
        .injector.get(ActionPanelComponent);

      // Act
      actionPanelComponent.createItem.emit();

      // Assert
      expect(eventService.publishEvent).toHaveBeenCalledWith('createNewItem', null);
    });
  });

  it('should publish an event when item has been double clicked', () => {
    const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
    eventService.publishEvent = jest.fn().mockName('publishEvent');

    const searchFacade = TestBed.inject(SearchFacade);
    searchFacade.selectedSearchResults$ = of(<any>[{}]);

    const searchProviderFacade = TestBed.inject(SearchProviderFacade);
    searchProviderFacade.selectedSearchProvider$ = of(<any>{
      key: 'provider-key',
      searchAdapter: { keywordSearchSupported: true },
    });

    const fixture = TestBed.createComponent(ContentSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onRowDblClicked({});

    expect(eventService.publishEvent).toHaveBeenCalledWith('addSearchItems', {
      providerKey: 'provider-key',
      data: [{}],
      filterKey: null,
    });
  });

  describe('Side Panel', () => {
    it('should hide side panel when result filter panel is open', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });
      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.isPanelOpen$ = of(true);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const sidePanel = testFixture.debugElement.query(By.css('.side-panel')).nativeElement as HTMLDivElement;
      expect(sidePanel.getAttribute('hidden')).not.toBeNull();
    });

    it('should show side panel when result filter panel is not open', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });
      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.isPanelOpen$ = of(false);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const sidePanel = testFixture.debugElement.query(By.css('.side-panel')).nativeElement as HTMLDivElement;
      expect(sidePanel.getAttribute('hidden')).toBeNull();
    });
  });

  describe('onDragEnd', () => {
    it('should set the currentSliderWidth and save the new size to local storage', () => {
      jest.spyOn(Storage.prototype, 'setItem')
      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      component.currentSliderWidth = '100';
      testFixture.detectChanges();

      component.onDragEnd(<any>{ sizes: [500] });

      expect(component.currentSliderWidth).toEqual('500');
      expect(Storage.prototype.setItem).toHaveBeenCalledWith('mep-content-search-slider-width', '500');
    });
  });
});
