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
      searchResults: undefined,
      pageSize: undefined, 
      pageChanged: new EventEmitter(), 
      selectionChanged: new EventEmitter() 
    }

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
    it('should provide the search results', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1', searchProvider: {} });

      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
      
      componentCreatorService.loadComponent = ()=> of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.searchResults).toBeDefined();
      expect(resultsComponentMock.searchResults).toEqual([]);
    });

    it('should provide the search page size', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1', searchProvider: { pageSize: 10 } });

      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchResults$ = of([]);

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(resultsComponentMock.pageSize).toEqual(10);
    });

    it('should provide the total count', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1', searchProvider: {} });

      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.totalCount$ = of(9);

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
      const componentInstanceStub = <any>{ totalCount: 0, changePage: of() };
      componentCreatorService.loadComponent = () => of(componentInstanceStub);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(componentInstanceStub.totalCount).toEqual(9);
    });

    it('should provide the page number', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1', searchProvider: {} });

      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.pageNumber$ = of(2);

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
      const componentInstanceStub = <any>{ pageNumber: 2, changePage: of() };
      componentCreatorService.loadComponent = () => of(componentInstanceStub);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(componentInstanceStub.pageNumber).toEqual(2);
    });

    it('should provide the pagination mode', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1', searchProvider: { paginationMode: 'client'} });

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
      const componentInstanceStub = <any>{ paginationMode: undefined, changePage: of() };
      componentCreatorService.loadComponent = () => of(componentInstanceStub);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();

      expect(componentInstanceStub.paginationMode).toBeDefined();
      expect(componentInstanceStub.paginationMode).toEqual('client');
    });

    it('should stop subscriptions after the panel is destroyed', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1', searchProvider: {} });

      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      const resultsSource = new BehaviorSubject([]);
      contentSearchFacade.searchResults$ = resultsSource.asObservable();

      const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
      
      componentCreatorService.loadComponent = () => of(resultsComponentMock);

      const fixture = TestBed.createComponent(ResultsPanelComponent);
      fixture.detectChanges();
      
      resultsSource.next([{ id: '1'}]);
      fixture.componentInstance.ngOnDestroy();
      resultsSource.next([{ id: '2'}]);
      
      expect(resultsComponentMock.searchResults).toEqual([{ id: '1'}]);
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

      resultsComponentMock.pageChanged.emit({ pageNumber: 1, pageSize: 1});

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

      resultsComponentMock.pageChanged.emit({ pageNumber: 1, pageSize: 1});

      expect(contentSearchFacade.gotoPage).not.toHaveBeenCalled();
    });

    it('should report which items have been selected', () => {
      const contentProviderFacade = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1', searchProvider: { } });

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
  })
});
