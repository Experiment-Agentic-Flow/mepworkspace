import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { ContentSearchComponent } from './content-search.component';
import { MockComponent } from 'ng-mocks';
import { SearchPanelComponent } from '../../components/content-panels/search-panel/search-panel.component';
import { By } from '@angular/platform-browser';
import { ActionPanelComponent } from '../../components/content-panels/action-panel/action-panel.component';
import { ResultsPanelComponent } from '../../components/content-panels/results-panel/results-panel.component';
import { ContentSearchFacade, ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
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

    const contentProviderFacadeStub = {
      selectedContentProvider$: of({ searchAdapter: { filterCategoriesSupported: true } }),
      contentProviders$: of()
    };

    const contentSearchFacadeStub = <any>{
      cancelSearch() { },
      clearState() { },
      selectedFilterCategories$: of([]),
      isSearching$: of(false),
      searchTerm$: of('')
    };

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
        { provide: ContentSearchFacade, useFactory: () => contentSearchFacadeStub },
        { provide: EventPublisherService, useFactory: () => eventPublisherServiceStub },
        { provide: ContentSearchConfigurationService, useFactory: () => configurationServiceStub },
        { provide: ContentProviderFacade, useFactory: () => contentProviderFacadeStub }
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

  it('should display the search panel', () => {
    const searchPanelComponent = fixture.debugElement
      .query(By.directive(SearchPanelComponent))
      .injector.get(SearchPanelComponent);

    expect(searchPanelComponent).not.toBe(null);
  });

  it('should display the filter panel when the option is turned on and provider supports filtering', () => {
    const contentSearchConfigurationService = TestBed.inject(
      ContentSearchConfigurationService
    ) as ContentSearchConfigurationService;
    spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
      showFilterPanel: true
    });

    const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
    contentProviderFacade.selectedContentProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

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

    const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
    contentProviderFacade.selectedContentProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: false } });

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

    const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
    contentProviderFacade.selectedContentProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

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

    const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
    contentProviderFacade.selectedContentProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: false } });

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;
    testFixture.detectChanges();

    const filterPanelComponent = testFixture.debugElement.query(By.directive(FilterPanelComponent));
    expect(filterPanelComponent).toBe(null);
  });

  it('Before a search, should display the Begin Your Search Image', () => {
    const beginYourSearchComponent = fixture.debugElement.nativeElement.querySelector('#beginYourSearch');
    const resultsPanelComponent = fixture.debugElement.nativeElement.querySelector('search-results-panel');

    component.ngOnInit();

    expect(component.isSearchPerformed).toBe(false);

    expect(beginYourSearchComponent).not.toBeNull();
    expect(resultsPanelComponent).toBeNull();
  });

  it('After a search, should display the search results panel', () => {
    const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.isSearching$ = of(true);

    component.ngOnInit();
    fixture.detectChanges();

    const resultsPanelComponent = fixture.debugElement.nativeElement.querySelector('#search-results-panel');
    const beginYourSearchComponent = fixture.debugElement.nativeElement.querySelector('#beginYourSearch');

    expect(component.isSearchPerformed).toBe(true);
    expect(resultsPanelComponent).not.toBeNull();
    expect(beginYourSearchComponent).toBeNull();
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

  it('should not call clearState when the component is destroyed if we have chosen to persist search state', () => {
    const configService = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;
    spyOnProperty(configService, 'options', 'get').and.returnValue(<any>{
      persistSearchState: true
    });

    fixture = TestBed.createComponent(ContentSearchComponent);
    component = fixture.componentInstance;

    const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.clearState = jasmine.createSpy('clearState');
    fixture.detectChanges();

    // Act
    fixture.destroy();

    // Assert
    expect(contentSearchFacade.clearState).not.toHaveBeenCalled();
  });

  it('should call clearState  when the component is destroyed if we have chosen not to persist search state', () => {
    const configService = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;
    spyOnProperty(configService, 'options', 'get').and.returnValue(<any>{
      persistSearchState: false
    });

    fixture = TestBed.createComponent(ContentSearchComponent);
    component = fixture.componentInstance;

    const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.clearState = jasmine.createSpy('clearState');
    fixture.detectChanges();

    // Act
    fixture.destroy();

    // Assert
    expect(contentSearchFacade.clearState).toHaveBeenCalled();
  });

  it('should display search result if the keyword search is in state', () => {
    const contentSearchConfigurationService = TestBed.inject(
      ContentSearchConfigurationService
    ) as ContentSearchConfigurationService;
    spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
      persistSearchState: true
    });

    const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.searchTerm$ =  of('search-term')

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;

    // Act
    testFixture.detectChanges();

    // Assert
    expect(component.isSearchPerformed).toBeTruthy();
  });

  it('should automatically start a clear state if not persisting search state', () => {
    const contentSearchConfigurationService = TestBed.inject(
      ContentSearchConfigurationService
    ) as ContentSearchConfigurationService;
    spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
      persistSearchState: true
    });

    const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.clearState = jasmine.createSpy('clearState');

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;

    // Act
    testFixture.detectChanges();

    // Assert
    expect(contentSearchFacade.clearState).not.toHaveBeenCalled();
  });

  it('should NOT start a clear state if persisting search state', () => {
    const contentSearchConfigurationService = TestBed.inject(
      ContentSearchConfigurationService
    ) as ContentSearchConfigurationService;
    spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
      persistSearchState: false
    });

    const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.clearState = jasmine.createSpy('clearState');

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;

    // Act
    testFixture.detectChanges();

    // Assert
    expect(contentSearchFacade.clearState).toHaveBeenCalled();
  });

  it('should automatically start a search for the specified search term', () => {
    const contentSearchConfigurationService = TestBed.inject(
      ContentSearchConfigurationService
    ) as ContentSearchConfigurationService;
    spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
      searchTerm: 'search-term'
    });

    const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.updateSearchTerm = jasmine.createSpy('updateSearchTerm');

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;

    // Act
    testFixture.detectChanges();

    // Assert
    expect(contentSearchFacade.updateSearchTerm).toHaveBeenCalledWith('search-term');
  });

  it('should NOT automatically start a search when a search term was not specified', () => {
    const contentSearchConfigurationService = TestBed.inject(
      ContentSearchConfigurationService
    ) as ContentSearchConfigurationService;
    spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
      searchTerm: ''
    });

    const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.updateSearchTerm = jasmine.createSpy('updateSearchTerm');

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;

    // Act
    testFixture.detectChanges();

    // Assert
    expect(contentSearchFacade.updateSearchTerm).not.toHaveBeenCalled();
  });

  it('should ensure that the search options are reset to default when the component is destroyed if not persisting search state', () => {
    const configService = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;
    spyOnProperty(configService, 'options', 'get').and.returnValue(<any>{
      persistSearchState: false
    });

    configService.resetContentSearchOptions = jasmine.createSpy('resetContentSearchOptions');
    fixture = TestBed.createComponent(ContentSearchComponent);

    // Act
    fixture.destroy();

    // Assert
    expect(configService.resetContentSearchOptions).toHaveBeenCalled();
  });

  it('should NOT reset the search options when the component is destroyed if persisting search state', () => {
    const configService = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;
    spyOnProperty(configService, 'options', 'get').and.returnValue(<any>{
      persistSearchState: true
    });

    configService.resetContentSearchOptions = jasmine.createSpy('resetContentSearchOptions');
    fixture = TestBed.createComponent(ContentSearchComponent);

    // Act
    fixture.destroy();

    // Assert
    expect(configService.resetContentSearchOptions).not.toHaveBeenCalled();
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
      actionPanelComponent.actionClicked.emit({ actionKey: 'addSearchItem', args: { providerKey: 'provider-key',  data: { id: '1' } } });

      // Assert
      expect(eventService.publishEvent).toHaveBeenCalledWith('addSearchItem', { providerKey: 'provider-key',  data: { id: '1' } });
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

      const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.selectedFilterCategories$ = <any>of([{ filterHeading: 'test' }]);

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

      const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.selectedFilterCategories$ = <any>of([{ name: 'filter-heading' }]);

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

      const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = <any>of({ searchAdapter: { filterCategoriesSupported: true } });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.selectedFilterCategories$ = <any>of([]);

      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();

      const breadCrumbPanelComponent = testFixture.debugElement.query(By.directive(BreadcrumbPanelComponent));

      expect(breadCrumbPanelComponent).toBeNull();
    });
  });
});
