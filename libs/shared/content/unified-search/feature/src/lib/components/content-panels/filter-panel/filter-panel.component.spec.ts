import { waitForAsync, TestBed } from '@angular/core/testing';
import { of, EMPTY, BehaviorSubject } from 'rxjs';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { SearchProviderFacade, SearchFilterFacade } from '@hcworkspace/shared/content/unified-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { FilterPanelComponent } from './filter-panel.component';
import { ISearchFilterPanelComponent } from '@hcworkspace/shared/content/unified-search/ui';
import { EventEmitter } from '@angular/core';
import { MockDirective, MockService } from 'ng-mocks';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { By } from '@angular/platform-browser';

describe('FilterPanelComponent', () => {
  let filterComponentMock: ISearchFilterPanelComponent;

  beforeEach(waitForAsync(() => {
    filterComponentMock = {
      filters: [],
      selectedFilterIds: [],
      itemExpanded: new EventEmitter<string>(),
      itemCollapsed: new EventEmitter<string>(),
      selectionChanged: new EventEmitter<string[]>(),
      config: {
        heading: 'Filter Title',
      }
    };

    const componentCreatorServiceStub = MockService(ComponentCreatorService, {
      loadComponent() {
        return EMPTY;
      },
    });

    const searchProviderFacadeStub = MockService(SearchProviderFacade, {
      selectedSearchProvider$: EMPTY,
    });

    const searchFilterFacadeStub = MockService(SearchFilterFacade, {
      filterCategories$: EMPTY,
      selectedFilterCategories$: EMPTY,
      isLoadingfilters$: of(false),
    });

    TestBed.configureTestingModule({
      declarations: [FilterPanelComponent, ContentHostDirective, MockDirective(SpinnerDirective)],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: SearchFilterFacade, useFactory: () => searchFilterFacadeStub },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(FilterPanelComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load the filter panel component for the currently selected provider', () => {
    const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
    searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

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

  it('should show a title on the filter panel if one has been specified', () => {
    const searchFilterFacade = TestBed.inject(SearchFilterFacade);
    searchFilterFacade.isLoadingfilters$ = of(true);

    const fixture = TestBed.createComponent(FilterPanelComponent);
    fixture.componentInstance.config = { heading: 'Filter Title' };
    fixture.detectChanges();

    const header = fixture.debugElement.query(By.css('.panel-header-title')).nativeElement;

    expect(header).toBeTruthy();
  });

  it('should not show a title on the filter panel if one has not been specified', () => {
    const searchFilterFacade = TestBed.inject(SearchFilterFacade);
    searchFilterFacade.isLoadingfilters$ = of(true);

    const fixture = TestBed.createComponent(FilterPanelComponent);
    fixture.componentInstance.config = null;
    fixture.detectChanges();

    const header = fixture.debugElement.query(By.css('.panel-header-title'));

    expect(header).toBeNull();
  });

  it('should display a busy spinner whilst loading filters', () => {
    const searchFilterFacade = TestBed.inject(SearchFilterFacade);
    searchFilterFacade.isLoadingfilters$ = of(true);

    const fixture = TestBed.createComponent(FilterPanelComponent);
    fixture.detectChanges();

    const busy = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

    expect(busy.mepSpinner).toBeTruthy();
  });

  it('should not display a busy spinner when loading filters is complete', () => {
    const searchFilterFacade = TestBed.inject(SearchFilterFacade);
    searchFilterFacade.isLoadingfilters$ = of(false);

    const fixture = TestBed.createComponent(FilterPanelComponent);
    fixture.detectChanges();

    const busy = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

    expect(busy.mepSpinner).toBeFalsy();
  });

  describe('Filter Panel Component Inputs', () => {
    it('should set the filters datasource and the config', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: {},
      });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(filterComponentMock);

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.filterCategories$ = of(<any>[{ id: '1' }]);
      searchFilterFacade.selectedFilterCategories$ = of(<any>[]);

      // Act
      const fixture = TestBed.createComponent(FilterPanelComponent);
      fixture.detectChanges();

      // Assert
      expect(filterComponentMock.filters).toEqual(<any>[{ id: '1' }]);
      expect(filterComponentMock.config).toEqual({heading: 'Filter Title'})
    });

    it('should set the currently selected filter ids', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: {},
      });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(filterComponentMock);

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.filterCategories$ = of(<any>[{ id: '1' }]);
      searchFilterFacade.selectedFilterCategories$ = of(<any>[{ id: '1' }]);

      // Act
      const fixture = TestBed.createComponent(FilterPanelComponent);
      fixture.detectChanges();

      // Assert
      expect(filterComponentMock.selectedFilterIds).toEqual(<any>['1']);
    });

    it('should search items on each catagory', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { categorySearchLevel: 'all' },
      });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(filterComponentMock);

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.filterCategories$ = of(<any>[{ id: '1' }]);
      searchFilterFacade.selectedFilterCategories$ = of(<any>[{ id: '1' }]);

      // Act
      const fixture = TestBed.createComponent(FilterPanelComponent);
      fixture.detectChanges();

      // Assert
      expect(filterComponentMock.categorySearchLevel).toEqual('all');
    });

    it('should search items on leaf catagory', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{
        id: '1',
        searchAdapter: { categorySearchLevel: 'leaf' },
      });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(filterComponentMock);

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.filterCategories$ = of(<any>[{ id: '1' }]);
      searchFilterFacade.selectedFilterCategories$ = of(<any>[{ id: '1' }]);

      // Act
      const fixture = TestBed.createComponent(FilterPanelComponent);
      fixture.detectChanges();

      // Assert
      expect(filterComponentMock.categorySearchLevel).toEqual('leaf');
    });

    it('should stop subscriptions after the panel is destroyed', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: { paginationMode: 'client' } });

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      const filterSource = new BehaviorSubject([]);
      searchFilterFacade.filterCategories$ = filterSource.asObservable();
      searchFilterFacade.selectedFilterCategories$ = of(<any>[]);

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
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(filterComponentMock);

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.filterCategories$ = of(<any>[]);
      searchFilterFacade.updateSelectedFilterCategories = jasmine.createSpy('updateSelectedFilterCategories');

      const fixture = TestBed.createComponent(FilterPanelComponent);
      fixture.detectChanges();

      // Act
      filterComponentMock.itemExpanded.emit('filter-id');

      // Assert
      expect(searchFilterFacade.updateSelectedFilterCategories).toHaveBeenCalledWith(['filter-id']);
    });

    it('should update the selected filters to be the parents of the collapsed filter', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(filterComponentMock);

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.filterCategories$ = of(<any>[]);
      searchFilterFacade.updateSelectedFilterCategories = jasmine.createSpy('updateSelectedFilterCategories');

      const fixture = TestBed.createComponent(FilterPanelComponent);
      filterComponentMock.selectedFilterIds = ['filter-id-a', 'filter-id-b', 'filter-id-c'];
      fixture.detectChanges();

      // Act
      filterComponentMock.itemCollapsed.emit('filter-id-b');

      // Assert
      expect(searchFilterFacade.updateSelectedFilterCategories).toHaveBeenCalledWith(['filter-id-a']);
    });

    it('should update the selected filters when a filter selection is changed', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(filterComponentMock);

      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.filterCategories$ = of(<any>[]);
      searchFilterFacade.updateSelectedFilterCategories = jasmine.createSpy('updateSelectedFilterCategories');

      const fixture = TestBed.createComponent(FilterPanelComponent);
      fixture.detectChanges();

      // Act
      filterComponentMock.selectionChanged.emit(['filter-id-a', 'filter-id-b']);

      // Assert
      expect(searchFilterFacade.updateSelectedFilterCategories).toHaveBeenCalledWith(['filter-id-a', 'filter-id-b']);
    });
  });
});
