import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  ResultFilterEffects,
  ResultFilterFacade,
  ScopedStore,
  ScopeService,
  SearchEffects,
  SearchFacade,
  SearchFilterEffects,
  SearchFilterFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content-search/data-access';
import { BeginYourSearchComponent } from '@hcworkspace/shared/content-search/ui';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ActionPanelComponent } from '../../components/content-panels/action-panel/action-panel.component';
import { AppliedResultFilterPanelComponent } from '../../components/content-panels/applied-result-filter-panel/applied-result-filter-panel.component';
import { BreadcrumbPanelComponent } from '../../components/content-panels/breadcrumb-panel/breadcrumb-panel.component';
import { FilterPanelComponent } from '../../components/content-panels/filter-panel/filter-panel.component';
import { ResultFilterPanelComponent } from '../../components/content-panels/result-filter-panel/result-filter-panel.component';
import { ResultsPanelComponent } from '../../components/content-panels/results-panel/results-panel.component';
import { SearchPanelComponent } from '../../components/content-panels/search-panel/search-panel.component';
import { ContentSearchOptions } from '../../models/content-search-options';
import { ContentSearchService } from '../../services/content-search.service';
import { EventPublisherService } from '../../services/event-publisher.service';
import { ContentSearchComponent } from './content-search.component';

describe('ContentSearchComponent', () => {
  let component: ContentSearchComponent;
  let fixture: ComponentFixture<ContentSearchComponent>;

  beforeEach(waitForAsync(() => {
    const eventPublisherServiceStub = {
      publishEvent() {},
      completeEventStreams() {},
    };

    const contentSearchServiceStub = MockService(ContentSearchService);

    const searchProviderFacadeStub = MockService(SearchProviderFacade, {
      selectedSearchProvider$: of(<any>{ searchAdapter: { filterCategoriesSupported: true } }),
      searchProviders$: of(),
    });

    const searchFilterFacadeStub = MockService(SearchFilterFacade, {
      selectedFilterCategories$: of([]),
    });

    const searchFacadeStub = MockService(SearchFacade, {
      selectedSearchResults$: of([]),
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

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      declarations: [
        ContentSearchComponent,
        MockComponent(SearchPanelComponent),
        MockComponent(FilterPanelComponent),
        MockComponent(ResultFilterPanelComponent),
        MockComponent(ResultsPanelComponent),
        MockComponent(ActionPanelComponent),
        MockComponent(BreadcrumbPanelComponent),
        MockComponent(BeginYourSearchComponent),
        MockComponent(AppliedResultFilterPanelComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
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
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContentSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add feature scope for the current instance', () => {
    const scopeService = TestBed.inject(ScopeService);
    const searchEffects = TestBed.inject(SearchEffects);
    const filterEffects = TestBed.inject(SearchFilterEffects);
    const resultFilterEffects = TestBed.inject(ResultFilterEffects);
    scopeService.addFeatureScope = jasmine.createSpy('addFeatureScope');
    const testFixture = TestBed.createComponent(ContentSearchComponent);
    testFixture.detectChanges();

    expect(scopeService.addFeatureScope).toHaveBeenCalledWith([searchEffects, filterEffects, resultFilterEffects]);
  });

  it('should register the configured search providers including any default selected provider', () => {
    const contentSearchService = TestBed.inject(ContentSearchService);
    contentSearchService.addSearchProviders = jasmine.createSpy('addSearchProviders');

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

      const resultsFilterFacade = TestBed.inject(ResultFilterFacade);
      resultsFilterFacade.isPanelOpen$ = of(false);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const filterPanelComponent = testFixture.debugElement.query(By.directive(FilterPanelComponent));
      expect(filterPanelComponent).not.toBe(null);
    });

    [
      { isFilterCategoriesSupported: false, isPanelOpen: false },
      { isFilterCategoriesSupported: false, isPanelOpen: true },
      { isFilterCategoriesSupported: true, isPanelOpen: true },
    ].forEach((testCase) => {
      it(`should NOT display the filter panel when filter search is ${
        testCase.isFilterCategoriesSupported ? 'supported' : 'not supported'
      } and return result filter panel is ${testCase.isPanelOpen ? 'open' : 'closed'}`, () => {
        const searchProviderFacade = TestBed.inject(SearchProviderFacade);
        searchProviderFacade.selectedSearchProvider$ = <any>(
          of({ searchAdapter: { filterCategoriesSupported: testCase.isFilterCategoriesSupported } })
        );

        const resultsFilterFacade = TestBed.inject(ResultFilterFacade);
        resultsFilterFacade.isPanelOpen$ = of(testCase.isPanelOpen);

        const testFixture = TestBed.createComponent(ContentSearchComponent);
        component = testFixture.componentInstance;
        testFixture.detectChanges();

        const filterPanelComponent = testFixture.debugElement.query(By.directive(FilterPanelComponent));
        expect(filterPanelComponent).toBe(null);
      });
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

  describe('Applied Result Filter Panel', () => {
    it('should display the applied result filter panel when result filter categories are selected', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ searchAdapter: { resultsFilteringSupported: true } });
      const resultsFilterFacade = TestBed.inject(ResultFilterFacade);
      resultsFilterFacade.selectedFilterCategories$ = of([
        {
          filterKey: 'manufacturerName',
          filterTitle: 'Manufacturer',
          filterItems: ['manufacturer1', 'manufacturer2'],
        },
      ]);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const appliedResultsFilterPanelComponent = testFixture.debugElement.query(
        By.directive(AppliedResultFilterPanelComponent)
      );
      expect(appliedResultsFilterPanelComponent).not.toBeNull();
    });

    it('should not display the return result filter panel when filter categories are not selected', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ searchAdapter: { resultsFilteringSupported: true } });
      const resultsFilterFacade = TestBed.inject(ResultFilterFacade);
      resultsFilterFacade.selectedFilterCategories$ = of();

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const appliedResultsFilterPanelComponent = testFixture.debugElement.query(
        By.directive(AppliedResultFilterPanelComponent)
      );
      expect(appliedResultsFilterPanelComponent).toBeNull();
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
      eventService.publishEvent = jasmine.createSpy('publishEvent');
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
      eventService.publishEvent = jasmine.createSpy('publishEvent');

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

      expect(eventService.publishEvent).toHaveBeenCalledWith('addSearchItem', {
        providerKey: 'provider-key',
        data: {},
      });
    });

    it('should publish an event when item has been double clicked', () => {
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      eventService.publishEvent = jasmine.createSpy('publishEvent');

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

      expect(eventService.publishEvent).toHaveBeenCalledWith('addSearchItem', {
        providerKey: 'provider-key',
        data: {},
      });
    });
  });

  describe('onCreateItem', () => {
    it('should publish an event reporting the search result item that was selected to be created', () => {
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      eventService.publishEvent = jasmine.createSpy('publishEvent');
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
    eventService.publishEvent = jasmine.createSpy('publishEvent');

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

    expect(eventService.publishEvent).toHaveBeenCalledWith('addSearchItem', {
      providerKey: 'provider-key',
      data: {},
    });
  });

  describe('Breadcrumbs', () => {
    it('should show the breadcrumb panel when there are filter categories selected', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.selectedFilterCategories$ = <any>of([{ filterHeading: 'test' }]);

      const resultsFilterFacade = TestBed.inject(ResultFilterFacade);
      resultsFilterFacade.isPanelOpen$ = of(false);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      testFixture.detectChanges();

      const breadCrumbPanelComponent = testFixture.debugElement.query(By.directive(BreadcrumbPanelComponent));

      expect(breadCrumbPanelComponent).not.toBeNull();
    });

    it('should hide breadcrumb panel when there are no selected filter categories', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.selectedFilterCategories$ = <any>of(undefined);

      const resultsFilterFacade = TestBed.inject(ResultFilterFacade);
      resultsFilterFacade.isPanelOpen$ = of(false);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const breadCrumbPanelComponent = testFixture.debugElement.query(By.directive(BreadcrumbPanelComponent));

      expect(breadCrumbPanelComponent).toBeNull();
    });

    it('should show the breadcrumb panel when there are filter categories selected and breadcrumbsEnabled is true', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.selectedFilterCategories$ = <any>of([{ filterHeading: 'test' }]);

      const resultsFilterFacade = TestBed.inject(ResultFilterFacade);
      resultsFilterFacade.isPanelOpen$ = of(false);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      testFixture.componentInstance.options.breadcrumbsEnabled = true;
      testFixture.detectChanges();

      const breadCrumbPanelComponent = testFixture.debugElement.query(By.directive(BreadcrumbPanelComponent));

      expect(breadCrumbPanelComponent).not.toBeNull();
    });

    it('should hide the breadcrumb panel when there are filter categories selected and breadcrumbsEnabled is false', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.selectedFilterCategories$ = <any>of([{ filterHeading: 'test' }]);

      const resultsFilterFacade = TestBed.inject(ResultFilterFacade);
      resultsFilterFacade.isPanelOpen$ = of(false);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      testFixture.componentInstance.options.breadcrumbsEnabled = false;
      testFixture.detectChanges();

      const breadCrumbPanelComponent = testFixture.debugElement.query(By.directive(BreadcrumbPanelComponent));

      expect(breadCrumbPanelComponent).toBeNull();
    });
  });
});
