import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { ContentSearchComponent } from './content-search.component';
import { MockComponent, MockService } from 'ng-mocks';
import { SearchPanelComponent } from '../../components/content-panels/search-panel/search-panel.component';
import { By } from '@angular/platform-browser';
import { ActionPanelComponent } from '../../components/content-panels/action-panel/action-panel.component';
import { ResultsPanelComponent } from '../../components/content-panels/results-panel/results-panel.component';
import {
  ScopedStore,
  ScopeService,
  SearchEffects,
  SearchFacade,
  SearchFilterEffects,
  SearchFilterFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content-search/data-access';
import { EventPublisherService } from '../../services/event-publisher.service';
import { ContentSearchOptions } from '../../models/content-search-options';
import { FilterPanelComponent } from '../../components/content-panels/filter-panel/filter-panel.component';
import { BreadcrumbPanelComponent } from '../../components/content-panels/breadcrumb-panel/breadcrumb-panel.component';
import { BeginYourSearchComponent } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchService } from '../../services/content-search.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('ContentSearchComponent', () => {
  let component: ContentSearchComponent;
  let fixture: ComponentFixture<ContentSearchComponent>;

  beforeEach(
    waitForAsync(() => {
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
        cancelSearch() {},
        clearState() {},
        isSearching$: of(false),
        searchTerm$: of(''),
      });

      const scopedStoreStub = MockService(ScopedStore);
      const scopeServiceStub = MockService(ScopeService);
      const searchEffectsStub = MockService(SearchEffects);
      const filterEffectsStub = MockService(SearchFilterEffects);

      TestBed.configureTestingModule({
        imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
        declarations: [
          ContentSearchComponent,
          MockComponent(SearchPanelComponent),
          MockComponent(FilterPanelComponent),
          MockComponent(ResultsPanelComponent),
          MockComponent(ActionPanelComponent),
          MockComponent(BreadcrumbPanelComponent),
          MockComponent(BeginYourSearchComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        ],
      }).compileComponents();

      TestBed.overrideProvider(ContentSearchService, { useFactory: () => contentSearchServiceStub });
      TestBed.overrideProvider(SearchFacade, { useFactory: () => searchFacadeStub });
      TestBed.overrideProvider(EventPublisherService, { useFactory: () => eventPublisherServiceStub });
      TestBed.overrideProvider(SearchProviderFacade, { useFactory: () => searchProviderFacadeStub });
      TestBed.overrideProvider(SearchFilterFacade, { useFactory: () => searchFilterFacadeStub });
      TestBed.overrideProvider(ScopedStore, { useFactory: () => scopedStoreStub });
      TestBed.overrideProvider(ScopeService, { useFactory: () => scopeServiceStub });
      TestBed.overrideProvider(SearchEffects, { useFactory: () => searchEffectsStub });
      TestBed.overrideProvider(SearchFilterEffects, { useFactory: () => filterEffectsStub });
    })
  );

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
    scopeService.addFeatureScope = jasmine.createSpy('addFeatureScope');
    const testFixture = TestBed.createComponent(ContentSearchComponent);
    testFixture.detectChanges();

    expect(scopeService.addFeatureScope).toHaveBeenCalledWith([searchEffects, filterEffects])
  });

  it('should register the configured search providers including any default selected provider', () => {
    const contentSearchService = TestBed.inject(ContentSearchService);
    contentSearchService.addSearchProviders = jasmine.createSpy('addSearchProviders');

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;
    component.options.providers = <any>[{ providerKey: 'provider-key' }];
    component.options.selectedProviderKey = 'provider-key'
    testFixture.detectChanges();

    expect(contentSearchService.addSearchProviders).toHaveBeenCalledWith(<any>[{ providerKey: 'provider-key' }], 'provider-key');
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
      configuredOptions.search.searchTerm = 'search-term'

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
    it('should display the filter panel when filter search is supported by the current provider', () => {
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

  describe('Action Panel', () => {
    it('should display the actions panel', () => {
      const actionPanelComponent = fixture.debugElement
        .query(By.directive(ActionPanelComponent))
        .injector.get(ActionPanelComponent);

      expect(actionPanelComponent).not.toBe(null);
    });

    it('should provide the actions panel with the configured action options', () => {
      const configuredOptions = new ContentSearchOptions();
      configuredOptions.actions.addSearchItem = { text: 'add' };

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
    it('should display the Begin Your Search image instead of the search results ONLY up until a search has been performed', () => {
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      const searchingSubject = new BehaviorSubject(false); // search not yet performed
      searchFacade.isSearching$ = searchingSubject.asObservable();

      fixture = TestBed.createComponent(ContentSearchComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      let beginYourSearchComponent = fixture.debugElement.nativeElement.querySelector('#beginYourSearch');
      let resultsPanelComponent = fixture.debugElement.nativeElement.querySelector('#search-results-panel');

      expect(beginYourSearchComponent).not.toBeNull();
      expect(resultsPanelComponent).toBeNull();

      searchingSubject.next(true); // search started
      fixture.detectChanges();

      beginYourSearchComponent = fixture.debugElement.nativeElement.querySelector('#beginYourSearch');
      resultsPanelComponent = fixture.debugElement.nativeElement.querySelector('#search-results-panel');

      expect(beginYourSearchComponent).toBeNull();
      expect(resultsPanelComponent).not.toBeNull();

      searchingSubject.next(false); // search finished
      fixture.detectChanges();

      beginYourSearchComponent = fixture.debugElement.nativeElement.querySelector('#beginYourSearch');
      resultsPanelComponent = fixture.debugElement.nativeElement.querySelector('#search-results-panel');

      expect(beginYourSearchComponent).toBeNull();
      expect(resultsPanelComponent).not.toBeNull();
    });

    it('should provide the results panel with the configured search results options', () => {
      const configuredOptions = new ContentSearchOptions();
      configuredOptions.searchResults.pageSize = 100;

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      component.options = configuredOptions;
      component.hasSearched$ = of(true);

      // Act
      testFixture.detectChanges();

      // Assert
      const panel = testFixture.debugElement
        .query(By.directive(ResultsPanelComponent))
        .injector.get(ResultsPanelComponent);

      expect(panel.options).toEqual(configuredOptions.searchResults);
    });
  });

  describe('Event Publishing', () => {
    it('should publish an event reporting the search result item that was selected to be added', () => {
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      eventService.publishEvent = jasmine.createSpy('publishEvent');
      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const actionPanelComponent = testFixture.debugElement
        .query(By.directive(ActionPanelComponent))
        .injector.get(ActionPanelComponent);

      // Act
      actionPanelComponent.actionClicked.emit({
        actionKey: 'addSearchItem',
        args: { providerKey: 'provider-key', data: { id: '1' } },
      });

      // Assert
      expect(eventService.publishEvent).toHaveBeenCalledWith('addSearchItem', {
        providerKey: 'provider-key',
        data: { id: '1' },
      });
    });
  });

  describe('Breadcrumbs', () => {
    it('should show the breadcrumb panel when there are filter categories selected', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.selectedFilterCategories$ = <any>of([{ filterHeading: 'test' }]);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      testFixture.detectChanges();

      const breadCrumbPanelComponent = testFixture.debugElement.query(By.directive(BreadcrumbPanelComponent));

      expect(breadCrumbPanelComponent).not.toBeNull();
    });

    it('should hide breadcrumb panel when there are no selected filter categories', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.selectedFilterCategories$ = <any>of([]);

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

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      testFixture.componentInstance.options.breadcrumbsEnabled = false;
      testFixture.detectChanges();

      const breadCrumbPanelComponent = testFixture.debugElement.query(By.directive(BreadcrumbPanelComponent));

      expect(breadCrumbPanelComponent).toBeNull();
    });
  });
});
