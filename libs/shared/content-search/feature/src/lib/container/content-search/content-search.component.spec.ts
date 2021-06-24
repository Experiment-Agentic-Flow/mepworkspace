import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { ContentSearchComponent } from './content-search.component';
import { MockComponent, MockService } from 'ng-mocks';
import { SearchPanelComponent } from '../../components/content-panels/search-panel/search-panel.component';
import { By } from '@angular/platform-browser';
import { ActionPanelComponent } from '../../components/content-panels/action-panel/action-panel.component';
import { ResultsPanelComponent } from '../../components/content-panels/results-panel/results-panel.component';
import { SearchFacade, SearchFilterFacade, SearchProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { EventPublisherService } from '../../services/event-publisher.service';
import { ContentSearchOptions } from '../../models/content-search-options';
import { ContentSearchConfigurationService } from '../../services/content-search-configuration.service';
import { FilterPanelComponent } from '../../components/content-panels/filter-panel/filter-panel.component';
import { BreadcrumbPanelComponent } from '../../components/content-panels/breadcrumb-panel/breadcrumb-panel.component';
import { BeginYourSearchComponent } from '@hcworkspace/shared/content-search/ui';

describe('ContentSearchComponent', () => {
  let component: ContentSearchComponent;
  let fixture: ComponentFixture<ContentSearchComponent>;

  beforeEach(async(() => {
    const eventPublisherServiceStub = {
      publishEvent() { },
      completeEventStreams() { }
    };

    const configurationServiceStub = {
      get options() {
        return new ContentSearchOptions();
      },
      resetContentSearchOptions() { },
      validateProviderConfig() { }
    };

    const searchProviderFacadeStub = MockService(SearchProviderFacade, {
      selectedSearchProvider$: of(<any>{ searchAdapter: { filterCategoriesSupported: true } }),
      searchProviders$: of()
    });

    const searchFilterFacadeStub = MockService(SearchFilterFacade,{
      selectedFilterCategories$: of([])
    });

    const searchFacadeStub = MockService(SearchFacade, {
      cancelSearch() { },
      clearState() { },
      isSearching$: of(false),
      searchTerm$: of('')
    });

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [
        ContentSearchComponent,
        MockComponent(SearchPanelComponent),
        MockComponent(FilterPanelComponent),
        MockComponent(ResultsPanelComponent),
        MockComponent(ActionPanelComponent),
        MockComponent(BreadcrumbPanelComponent),
        MockComponent(BeginYourSearchComponent)
      ],
      providers: [
        { provide: SearchFacade, useFactory: () => searchFacadeStub },
        { provide: EventPublisherService, useFactory: () => eventPublisherServiceStub },
        { provide: ContentSearchConfigurationService, useFactory: () => configurationServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: SearchFilterFacade, useFactory: () => searchFilterFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContentSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('showSearchPanel', () => {
    it('should display the search panel when the option is turned on', () => {
      const contentSearchConfigurationService = TestBed.inject(
        ContentSearchConfigurationService
      ) as ContentSearchConfigurationService;
      spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
        showSearchPanel: true
      });

      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { keywordSearchSupported: true } });

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const searchPanelComponent = testFixture.debugElement.query(By.directive(SearchPanelComponent));
      expect(searchPanelComponent).not.toBe(null);
    });

    it('should NOT display the search panel when the option is turned off', () => {
      const contentSearchConfigurationService = TestBed.inject(
        ContentSearchConfigurationService
      ) as ContentSearchConfigurationService;
      spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
        showSearchPanel: false
      });

      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { keywordSearchSupported: false } });

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const searchPanelComponent = testFixture.debugElement.query(By.directive(SearchPanelComponent));
      expect(searchPanelComponent).toBe(null);
    });
  });

  it('should display the filter panel when the option is turned on and provider supports filtering', () => {
    const contentSearchConfigurationService = TestBed.inject(
      ContentSearchConfigurationService
    ) as ContentSearchConfigurationService;
    spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
      showFilterPanel: true
    });

    const searchProviderFacade = TestBed.inject(SearchProviderFacade);
    searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;
    testFixture.detectChanges();

    const filterPanelComponent = testFixture.debugElement.query(By.directive(FilterPanelComponent));
    expect(filterPanelComponent).not.toBe(null);
  });

  it('should NOT display the filter panel when the option is turned on, but provider does not support filtering', () => {
    const contentSearchConfigurationService = TestBed.inject(
      ContentSearchConfigurationService
    ) as ContentSearchConfigurationService;
    spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
      showFilterPanel: true
    });

    const searchProviderFacade = TestBed.inject(SearchProviderFacade);
    searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: false } });

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;
    testFixture.detectChanges();

    const filterPanelComponent = testFixture.debugElement.query(By.directive(FilterPanelComponent));
    expect(filterPanelComponent).toBe(null);
  });

  it('should NOT display the filter panel when the option is turned off and provider supports filtering', () => {
    const contentSearchConfigurationService = TestBed.inject(
      ContentSearchConfigurationService
    ) as ContentSearchConfigurationService;
    spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
      showFilterPanel: false
    });

    const searchProviderFacade = TestBed.inject(SearchProviderFacade);
    searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;
    testFixture.detectChanges();

    const filterPanelComponent = testFixture.debugElement.query(By.directive(FilterPanelComponent));
    expect(filterPanelComponent).toBe(null);
  });

  it('should NOT display the filter panel when the option is turned off, and provider does not support filtering', () => {
    const contentSearchConfigurationService = TestBed.inject(
      ContentSearchConfigurationService
    ) as ContentSearchConfigurationService;
    spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
      showFilterPanel: false
    });

    const searchProviderFacade = TestBed.inject(SearchProviderFacade);
    searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: false } });

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;
    testFixture.detectChanges();

    const filterPanelComponent = testFixture.debugElement.query(By.directive(FilterPanelComponent));
    expect(filterPanelComponent).toBe(null);
  });

  it('should display the Begin Your Search Image instead of the search results ONLY up until a search has been performed', () => {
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

  it('should display the actions panel', () => {
    const actionPanelComponent = fixture.debugElement
      .query(By.directive(ActionPanelComponent))
      .injector.get(ActionPanelComponent);

    expect(actionPanelComponent).not.toBe(null);
  });

  it('should provide the actions panel with action items options', () => {
    const contentSearchConfigurationService = TestBed.inject(
      ContentSearchConfigurationService
    ) as ContentSearchConfigurationService;
    spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
      searchTerm: '',
      actions: { option: 'option-1' }
    });

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;

    // Act
    testFixture.detectChanges();

    // Assert
    const actionPanelComponent = testFixture.debugElement
      .query(By.directive(ActionPanelComponent))
      .injector.get(ActionPanelComponent);
    expect(actionPanelComponent.actionOptions).toEqual(<any>{ option: 'option-1' });
  });

  it('should call clearState  when the component is destroyed', () => {
    const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
    searchFacade.clearState = jasmine.createSpy('clearState');
    fixture.detectChanges();

    // Act
    fixture.destroy();

    // Assert
    expect(searchFacade.clearState).toHaveBeenCalled();
  });

  it('should ensure that the search options are reset to default when the component is destroyed', () => {
    const configService = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;
    configService.resetContentSearchOptions = jasmine.createSpy('resetContentSearchOptions');
    fixture = TestBed.createComponent(ContentSearchComponent);

    // Act
    fixture.destroy();

    // Assert
    expect(configService.resetContentSearchOptions).toHaveBeenCalled();
  });

  it('should automatically start a search for the specified search term', () => {
    const contentSearchConfigurationService = TestBed.inject(
      ContentSearchConfigurationService
    ) as ContentSearchConfigurationService;
    spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
      searchTerm: 'search-term'
    });

    const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
    searchFacade.updateSearchTerm = jasmine.createSpy('updateSearchTerm');

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;

    // Act
    testFixture.detectChanges();

    // Assert
    expect(searchFacade.updateSearchTerm).toHaveBeenCalledWith('search-term');
  });

  it('should NOT automatically start a search when a search term was not specified', () => {
    const contentSearchConfigurationService = TestBed.inject(
      ContentSearchConfigurationService
    ) as ContentSearchConfigurationService;
    spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
      searchTerm: ''
    });

    const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
    searchFacade.updateSearchTerm = jasmine.createSpy('updateSearchTerm');

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;

    // Act
    testFixture.detectChanges();

    // Assert
    expect(searchFacade.updateSearchTerm).not.toHaveBeenCalled();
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
      actionPanelComponent.actionClicked.emit({ actionKey: 'addSearchItem', args: { providerKey: 'provider-key', data: { id: '1' } } });

      // Assert
      expect(eventService.publishEvent).toHaveBeenCalledWith('addSearchItem', { providerKey: 'provider-key', data: { id: '1' } });
    });

    it('should ensure all events are completed when the component is destroyed', () => {
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      eventService.completeEventStreams = jasmine.createSpy('completeEventStreams');
      fixture = TestBed.createComponent(ContentSearchComponent);

      // Act
      fixture.destroy();

      // Assert
      expect(eventService.completeEventStreams).toHaveBeenCalled();
    });
  });

  describe('Breadcrumbs', () => {
    it('should show breadcrumb panel when filter panel is visible and there are filter categories selected', () => {
      const contentSearchConfigurationService = TestBed.inject(
        ContentSearchConfigurationService
      ) as ContentSearchConfigurationService;
      spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
        showFilterPanel: true
      });

      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.selectedFilterCategories$ = <any>of([{ filterHeading: 'test' }]);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      testFixture.detectChanges();

      const breadCrumbPanelComponent = testFixture.debugElement
        .query(By.directive(BreadcrumbPanelComponent));

      expect(breadCrumbPanelComponent).not.toBeNull();
    });

    it('should hide breadcrumb panel when filter panel is hidden', () => {
      const contentSearchConfigurationService = TestBed.inject(
        ContentSearchConfigurationService
      ) as ContentSearchConfigurationService;
      spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
        showFilterPanel: false
      });

      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.selectedFilterCategories$ = <any>of([{ name: 'filter-heading' }]);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const breadCrumbPanelComponent = testFixture.debugElement.query(By.directive(BreadcrumbPanelComponent));

      expect(breadCrumbPanelComponent).toBeNull();
    });

    it('should hide breadcrumb panel when there are no selected filter categories', () => {
      const contentSearchConfigurationService = TestBed.inject(
        ContentSearchConfigurationService
      ) as ContentSearchConfigurationService;
      spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
        showFilterPanel: true
      });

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
  });
});
