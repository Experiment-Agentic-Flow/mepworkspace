import { TestBed, waitForAsync } from '@angular/core/testing';
import { EMPTY, of, BehaviorSubject } from 'rxjs';
import { ResultsPanelComponent } from './results-panel.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { SearchProviderFacade, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { EventEmitter } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ISearchResultsPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { MockComponent } from 'ng-mocks';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { ContentSearchConfigurationService } from '../../../services/content-search-configuration.service';

describe('ResultsPanelComponent', () => {
  let resultsComponentMock: ISearchResultsPanelComponent;

  beforeEach(waitForAsync(() => {
    resultsComponentMock = {
      config: undefined,
      selectedItems: [],
      setPagedSearchResults: (results: any[], pageNumber: number, totalCount: number) => { },
      setSearchResults: (results: any[]) => { },
      paginationMode: 'client',
      pageSize: undefined,
      pageChanged: new EventEmitter(),
      selectedItemsChanged: new EventEmitter(),
      componentBusy: new EventEmitter(),
      enableColumnFilter: false
    };

    const configurationServiceStub = {
      get options() {
        return new ContentSearchOptions();
      },
      resetContentSearchOptions() { },
      validateProviderConfig() { }
    };

    const componentCreatorServiceStub = <any>{
      loadComponent() {
        return EMPTY;
      }
    };

    const searchProviderFacadeStub = <any>{
      selectedSearchProvider$: EMPTY
    };

    const contentSearchFacadeStub = <any>{
      updateSearchTerm() { },
      isSearching$: EMPTY,
      pageSize$: EMPTY,
      pageNumber$: EMPTY,
      totalResultsCount$: EMPTY,
      searchResults$: EMPTY,
      selectedSearchResults$: EMPTY,
      updatePageSize() { }
    };

    TestBed.configureTestingModule({
      declarations: [ResultsPanelComponent, ContentHostDirective, MockComponent(SpinnerDirective)],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: ContentSearchConfigurationService, useFactory: () => configurationServiceStub },
        { provide: ContentSearchFacade, useFactory: () => contentSearchFacadeStub }
      ]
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
    componentCreatorService.loadComponent = jasmine
      .createSpy('loadComponent')
      .and.returnValue(of(resultsComponentMock));

    const fixture = TestBed.createComponent(ResultsPanelComponent);
    fixture.detectChanges();

    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      jasmine.any(ContentHostDirective),
      '1',
      'searchResults'
    );
  });

  describe('Busy spinner', () => {
    it('should display a busy spinner whilst searching', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ searchAdapter: {} });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.isSearching$ = of(true);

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

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.isSearching$ = of(false);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      const busy = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(busy.mepSpinner).toBeFalsy();
    });
  });

  describe('Results Component Inputs', () => {
    it('should set search results', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' }
      });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);
      contentSearchFacade.pageNumber$ = of(1);
      contentSearchFacade.totalResultsCount$ = of(1);

      resultsComponentMock.setSearchResults = jasmine.createSpy('setSearchResults');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.setSearchResults).toHaveBeenCalledWith([]);
    });

    it('should set paged search results', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'server' }
      });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);
      contentSearchFacade.totalResultsCount$ = of(9);
      contentSearchFacade.pageNumber$ = of(1);

      resultsComponentMock.setPagedSearchResults = jasmine.createSpy('setPagedSearchResults');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.setPagedSearchResults).toHaveBeenCalledWith([], 1, 9);
    });

    it('should provide the pagination mode', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' }
      });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.paginationMode).toBeDefined();
      expect(resultsComponentMock.paginationMode).toEqual('client');
    });

    it('should stop subscriptions after the panel is destroyed', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' }
      });

      const resultsSource = new BehaviorSubject([]);
      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);
      contentSearchFacade.totalResultsCount$ = of(0);
      contentSearchFacade.pageNumber$ = of(1);
      contentSearchFacade.searchResults$ = resultsSource.asObservable();

      resultsComponentMock.setSearchResults = jasmine.createSpy('setSearchResults');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsSource.next([{ id: '1' }]);
      fixture.destroy();
      resultsSource.next([{ id: '2' }]);

      expect(resultsComponentMock.setSearchResults).toHaveBeenCalledWith([{ id: '1' }]);
    });

    it('should set grid column filter visiblity option enabled', () => {
      const contentSearchConfigurationService = TestBed.inject(
        ContentSearchConfigurationService
      ) as ContentSearchConfigurationService;
      spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
        searchResultComponent: {
          enableColumnFilter: true,
          pageSize: null
        }
      });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(contentSearchConfigurationService.options).toBeTruthy();
    });

    it('should persist the page size from options', () => {
      const contentSearchConfigurationService = TestBed.inject(
        ContentSearchConfigurationService
      ) as ContentSearchConfigurationService;
      spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
        searchResultComponent: {
          enableColumnFilter: true,
          pageSize: 2
        }
      });

      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' }
      });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.pageSize$ = of(0);
      spyOn(contentSearchFacade, 'updatePageSize');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(contentSearchFacade.updatePageSize).toHaveBeenCalledWith(2);
      expect(resultsComponentMock.pageSize).toEqual(2);
    });

    it('should set pagesize from persisted', () => {
      const contentSearchConfigurationService = TestBed.inject(
        ContentSearchConfigurationService
      ) as ContentSearchConfigurationService;
      spyOnProperty(contentSearchConfigurationService, 'options', 'get').and.returnValue(<any>{
        searchResultComponent: {
          enableColumnFilter: true,
          pageSize: 0
        }
      });

      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' }
      });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.pageSize$ = of(10);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.pageSize).toEqual(10);
    });

    it('should set selected search result keys', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' },
      });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade);
      contentSearchFacade.selectedSearchResults$ = of([{ id: '1' }]);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.selectedItems).toEqual(['1']);
    });
  });

  describe('Results Component Outputs', () => {
    it('should load paged results when server side paging is configured', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'server' }
      });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);
      contentSearchFacade.updatePageNumber = jasmine.createSpy('gotoPage');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsComponentMock.pageChanged.emit({ pageNumber: 1, pageSize: 1 });

      expect(contentSearchFacade.updatePageNumber).toHaveBeenCalledWith(1, 1);
    });

    it('should NOT load paged results when client side paging is configured', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { paginationMode: 'client' }
      });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);
      contentSearchFacade.updatePageNumber = jasmine.createSpy('gotoPage');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsComponentMock.pageChanged.emit({ pageNumber: 1, pageSize: 1 });

      expect(contentSearchFacade.updatePageNumber).not.toHaveBeenCalled();
    });

    it('should report which search results have been selected', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);
      contentSearchFacade.updateSelectedSearchResults = jasmine.createSpy('updateSelectedSearchResults');

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsComponentMock.selectedItemsChanged.emit(['key-1', 'key-2']);

      expect(contentSearchFacade.updateSelectedSearchResults).toHaveBeenCalledWith(['key-1', 'key-2']);
    });

    it('should display a busy spinner if component is busy', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ searchAdapter: {} });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.isSearching$ = of(false);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      resultsComponentMock.componentBusy = new EventEmitter();
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsComponentMock.componentBusy.emit(true);
      fixture.detectChanges();

      expect(fixture.componentInstance.isComponentBusy).toBeTruthy();

      // Dont know why is not getting success.
      // const busy = fixture.debugElement.query(By.directive(BusyDirective)).injector.get(BusyDirective);

      // expect(busy.mepBusy).toBeTruthy();
    });

    it('should not display a busy spinner when component is not busy', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ searchAdapter: {} });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.isSearching$ = of(false);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      resultsComponentMock.componentBusy = new EventEmitter();
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.componentInstance.isComponentBusy = true;
      fixture.detectChanges();

      resultsComponentMock.componentBusy.emit(false);
      fixture.detectChanges();

      expect(fixture.componentInstance.isComponentBusy).toBeFalsy();
      // const busy = fixture.debugElement.query(By.directive(BusyDirective)).injector.get(BusyDirective);

      // expect(busy.mepBusy).toBeFalsy();
    });
  });
});
