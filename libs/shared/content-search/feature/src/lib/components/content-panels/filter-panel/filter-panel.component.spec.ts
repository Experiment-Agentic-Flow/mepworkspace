import { async, TestBed } from '@angular/core/testing';
import { of, EMPTY, BehaviorSubject } from 'rxjs';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { ContentProviderFacade, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { FilterPanelComponent } from './filter-panel.component';
import { ISearchFilterPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { EventEmitter } from '@angular/core';
import { MockDirective } from 'ng-mocks';
import { BusyDirective } from '@hcworkspace/utils-common';
import { By } from '@angular/platform-browser';

describe('FilterPanelComponent', () => {
  let filterComponentMock: ISearchFilterPanelComponent;

  beforeEach(async(() => {
    filterComponentMock = {
      filters: [],
      selectedFilterIds: [],
      itemExpanded: new EventEmitter<string>(),
      itemCollapsed: new EventEmitter<string>(),
      itemSelected: new EventEmitter<string>(),
      selectionChanged: new EventEmitter<string[]>()
    };

    const componentCreatorServiceStub = <any>{
      loadComponent() { return EMPTY; }
    };

    const contentproviderFacadeStub = <any>{
      selectedContentProvider$: EMPTY
    };

    const contentSearchFacadeStub = <any>{
      loadFilterCategories() { },
      updateSelectedFilters() { },
      filterCategories$: EMPTY,
      selectedFilterCategories$: EMPTY,
      isLoadingfilters$: of(false)
    };

    TestBed.configureTestingModule({
      declarations: [FilterPanelComponent, ContentHostDirective, MockDirective(BusyDirective)],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: ContentProviderFacade, useFactory: () => contentproviderFacadeStub },
        { provide: ContentSearchFacade, useFactory: () => contentSearchFacadeStub }
      ]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(FilterPanelComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load the filter panel component for the currently selected provider', () => {
    const contentProviderService = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
    contentProviderService.selectedContentProvider$ = of(<any>{ id: '1' });

    const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jasmine.createSpy('loadComponent').and.returnValue(of(filterComponentMock));

    // Act
    const fixture = TestBed.createComponent(FilterPanelComponent);
    fixture.detectChanges();

    // Assert
    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      jasmine.any(ContentHostDirective),
      '1',
      'searchFilter'
    );
  });


  it('should not  be call loadFilterCategories when  the filter categories exists in state', () => {
    const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.filterCategories$ = of(<any>[{ id: '1' }]);
    contentSearchFacade.selectedFilterCategories$ = of(<any>[]);
    contentSearchFacade.loadFilterCategories = jasmine.createSpy('loadFilterCategories');

    const fixture = TestBed.createComponent(FilterPanelComponent);
    fixture.detectChanges();
    expect(contentSearchFacade.loadFilterCategories).not.toHaveBeenCalled();

  });

  it('should call loadFilterCategories when the filter categories dont exists in state and filters arent already loading', () => {
    const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.filterCategories$ = of(<any>[]);
    contentSearchFacade.isLoadingfilters$ = of(false);
    contentSearchFacade.selectedFilterCategories$ = of(<any>[]);
    contentSearchFacade.loadFilterCategories = jasmine.createSpy('loadFilterCategories');

    const fixture = TestBed.createComponent(FilterPanelComponent);
    fixture.detectChanges();
    expect(contentSearchFacade.loadFilterCategories).toHaveBeenCalled();

  });

  it('should not call loadFilterCategories when the filter categories dont exists in state but filters are already loading', () => {
    const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.filterCategories$ = of(<any>[]);
    contentSearchFacade.isLoadingfilters$ = of(true);
    contentSearchFacade.selectedFilterCategories$ = of(<any>[]);
    contentSearchFacade.loadFilterCategories = jasmine.createSpy('loadFilterCategories');

    const fixture = TestBed.createComponent(FilterPanelComponent);
    fixture.detectChanges();
    expect(contentSearchFacade.loadFilterCategories).not.toHaveBeenCalled();

  });
  

  it('should display a busy spinner whilst loading filters', () => {
    const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.isLoadingfilters$ = of(true);

    const fixture = TestBed.createComponent(FilterPanelComponent);
    fixture.detectChanges();

    const busy = fixture.debugElement.query(By.directive(BusyDirective)).injector.get(BusyDirective);

    expect(busy.mepBusy).toBeTruthy();
  });

  it('should not display a busy spinner when loading filters is complete', () => {
    const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.isLoadingfilters$ = of(false);

    const fixture = TestBed.createComponent(FilterPanelComponent);
    fixture.detectChanges();

    const busy = fixture.debugElement.query(By.directive(BusyDirective)).injector.get(BusyDirective);

    expect(busy.mepBusy).toBeFalsy();
  });

  describe('Filter Panel Component Inputs', () => {
    it('should set the filters datasource', () => {
      const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1' });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(filterComponentMock);

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.filterCategories$ = of(<any>[{ id: '1' }]);
      contentSearchFacade.selectedFilterCategories$ = of(<any>[]);

      // Act
      const fixture = TestBed.createComponent(FilterPanelComponent);
      fixture.detectChanges();

      // Assert
      expect(filterComponentMock.filters).toEqual(<any>[{ id: '1' }]);
    });

    it('should set the currently selected filter ids', () => {
      const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1' });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(filterComponentMock);

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.filterCategories$ = of(<any>[{ id: '1' }]);
      contentSearchFacade.selectedFilterCategories$ = of(<any>[{ id: '1' }]);

      // Act
      const fixture = TestBed.createComponent(FilterPanelComponent);
      fixture.detectChanges();

      // Assert
      expect(filterComponentMock.selectedFilterIds).toEqual(<any>['1']);
    });

    it('should stop subscriptions after the panel is destroyed', () => {
      const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1', searchProvider: { paginationMode: 'client' } });

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      const filterSource = new BehaviorSubject([]);
      contentSearchFacade.filterCategories$ = filterSource.asObservable();
      contentSearchFacade.selectedFilterCategories$ = of(<any>[]);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(filterComponentMock);

      const fixture = TestBed.createComponent(FilterPanelComponent);
      fixture.detectChanges();

      filterSource.next([{ id: '1' }]);
      fixture.componentInstance.ngOnDestroy();
      filterSource.next([{ id: '2' }]);

      expect(filterComponentMock.filters).toEqual(<any>[{ id: '1' }]);
    });
  });

  describe('Filter Panel Component Outputs', () => {
    it('should update the selected filters when a filter is expanded to include the expanded filter', () => {
      const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1', searchProvider: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(filterComponentMock);

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.filterCategories$ = of(<any>[]);
      contentSearchFacade.updateSelectedFilters = jasmine.createSpy('updateSelectedFilters');

      const fixture = TestBed.createComponent(FilterPanelComponent);
      fixture.detectChanges();

      // Act
      filterComponentMock.itemExpanded.emit('filter-id');

      // Assert
      expect(contentSearchFacade.updateSelectedFilters).toHaveBeenCalledWith(['filter-id']);
    });

    it('should update the selected filters to be the parents of the collapsed filter', () => {
      const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1', searchProvider: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(filterComponentMock);

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.filterCategories$ = of(<any>[]);
      contentSearchFacade.updateSelectedFilters = jasmine.createSpy('updateSelectedFilters');

      const fixture = TestBed.createComponent(FilterPanelComponent);
      filterComponentMock.selectedFilterIds = ['filter-id-a', 'filter-id-b', 'filter-id-c']
      fixture.detectChanges();

      // Act
      filterComponentMock.itemCollapsed.emit('filter-id-b');

      // Assert
      expect(contentSearchFacade.updateSelectedFilters).toHaveBeenCalledWith(['filter-id-a']);
    });

    it('should update the selected filters when a filter selection is changed', () => {
      const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1', searchProvider: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(filterComponentMock);

      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.filterCategories$ = of(<any>[]);
      contentSearchFacade.updateSelectedFilters = jasmine.createSpy('updateSelectedFilters');

      const fixture = TestBed.createComponent(FilterPanelComponent);
      fixture.detectChanges();

      // Act
      filterComponentMock.selectionChanged.emit(['filter-id-a', 'filter-id-b']);

      // Assert
      expect(contentSearchFacade.updateSelectedFilters).toHaveBeenCalledWith(['filter-id-a', 'filter-id-b']);
    });
  });
});
