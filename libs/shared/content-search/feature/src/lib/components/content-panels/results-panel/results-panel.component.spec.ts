import { async, TestBed } from '@angular/core/testing';
import { EMPTY, of, BehaviorSubject, ReplaySubject } from 'rxjs';
import { ResultsPanelComponent } from './results-panel.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentProviderFacade, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { Directive, Input, EventEmitter } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ISearchResultsPanelComponent } from '@hcworkspace/shared/content-search/ui';

describe('ResultsPanelComponent', () => {
  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  let resultsComponentMock: ISearchResultsPanelComponent;

  beforeEach(async(() => {
    resultsComponentMock = {
      config: undefined,
      setPagedSearchResults: (results: any[], pageNumber: number, totalCount: number) => {},
      setSearchResults: (results: any[]) => {},
      paginationMode: 'client',
      pageSize: undefined,
      pageChanged: new EventEmitter(),
      selectionChanged: new EventEmitter()
    };

    const componentCreatorServiceStub = <any>{
      loadComponent() {
        return EMPTY;
      }
    };

    const contentproviderFacadeStub = <any>{
      selectedContentProvider$: EMPTY
    };

    const contentSearchFacadeStub = <any>{
      updateSearchTerm() {},
      isSearching$: of(false),
      pageNumber$: of(1),
      totalCount$: of(0),
      searchResults$: of([])
    };

    TestBed.configureTestingModule({
      declarations: [ResultsPanelComponent, ContentHostDirective, BusyStubDirective],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: ContentProviderFacade, useFactory: () => contentproviderFacadeStub },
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
    const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
    contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1' });

    const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jasmine.createSpy('loadComponent').and.returnValue(EMPTY);

    const fixture = TestBed.createComponent(ResultsPanelComponent);
    fixture.detectChanges();

    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      jasmine.any(ContentHostDirective),
      '1',
      'searchResults'
    );
  });

  it('should display a busy spinner whilst searching', () => {
    const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.isSearching$ = of(true);

    const fixture = TestBed.createComponent(ResultsPanelComponent);
    fixture.detectChanges();

    const busy = fixture.debugElement.query(By.directive(BusyStubDirective)).injector.get(BusyStubDirective);

    expect(busy.mepBusy).toBeTruthy();
  });

  it('should not display a busy spinner whilst not searching', () => {
    const fixture = TestBed.createComponent(ResultsPanelComponent);
    fixture.detectChanges();

    const busy = fixture.debugElement.query(By.directive(BusyStubDirective)).injector.get(BusyStubDirective);

    expect(busy.mepBusy).toBeFalsy();
  });

  describe('Results Component Inputs', () => {
    it('should set search results', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{
        id: '1',
        searchProvider: { paginationMode: 'client' }
      });

      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);

      resultsComponentMock.setSearchResults = jasmine.createSpy('setSearchResults');

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.setSearchResults).toHaveBeenCalledWith([]);
    });

    it('should set paged search results', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{
        id: '1',
        searchProvider: { paginationMode: 'server' }
      });

      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);
      contentSearchFacade.totalCount$ = of(9);
      contentSearchFacade.pageNumber$ = of(1);

      resultsComponentMock.setPagedSearchResults = jasmine.createSpy('setPagedSearchResults');

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.setPagedSearchResults).toHaveBeenCalledWith([], 1, 9);
    });

    it('should provide the pagination mode', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{
        id: '1',
        searchProvider: { paginationMode: 'client' }
      });

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.paginationMode).toBeDefined();
      expect(resultsComponentMock.paginationMode).toEqual('client');
    });

    it('should stop subscriptions after the panel is destroyed', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1', searchProvider: { paginationMode: 'client'} });

      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      const resultsSource = new BehaviorSubject([]);
      contentSearchFacade.searchResults$ = resultsSource.asObservable();

      resultsComponentMock.setSearchResults = jasmine.createSpy('setSearchResults');

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsSource.next([{ id: '1' }]);
      fixture.componentInstance.ngOnDestroy();
      resultsSource.next([{ id: '2' }]);

      expect(resultsComponentMock.setSearchResults).toHaveBeenCalledWith([{ id: '1' }]);
    });
  });

  describe('Results Component Outputs', () => {
    it('should load page results when server side paging is configured', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{
        id: '1',
        searchProvider: { paginationMode: 'server' }
      });

      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);
      contentSearchFacade.gotoPage = jasmine.createSpy('gotoPage');

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;

      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsComponentMock.pageChanged.emit({ pageNumber: 1, pageSize: 1 });

      expect(contentSearchFacade.gotoPage).toHaveBeenCalledWith(1, 1);
    });

    it('should NOT load page results when client side paging is configured', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{
        id: '1',
        searchProvider: { paginationMode: 'client' }
      });

      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);
      contentSearchFacade.gotoPage = jasmine.createSpy('gotoPage');

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;

      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsComponentMock.pageChanged.emit({ pageNumber: 1, pageSize: 1 });

      expect(contentSearchFacade.gotoPage).not.toHaveBeenCalled();
    });

    it('should report which items have been selected', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1', searchProvider: {} });

      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);
      contentSearchFacade.searchResultsSelected = jasmine.createSpy('searchItemsSelected');

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;

      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      resultsComponentMock.selectionChanged.emit(['key-1', 'key-2']);

      expect(contentSearchFacade.searchResultsSelected).toHaveBeenCalledWith(['key-1', 'key-2']);
    });
  });
});
