import { waitForAsync, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { ResultFilterFacade, SearchProviderFacade } from '@hcworkspace/shared/content/unified-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ResultFilterPanelComponent } from './result-filter-panel.component';
import { IResultFilterPanelComponent, ResultFilterCategory } from '@hcworkspace/shared/content/unified-search/ui';
import { MockService } from 'ng-mocks';
import { EventEmitter, provideZoneChangeDetection } from '@angular/core';

describe('ResultFilterPanelComponent', () => {
  let resultFilterComponentMock: IResultFilterPanelComponent;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();

    resultFilterComponentMock = {
      filterCategories: [],
      isLoading: false,
      resultFiltersApplied: new EventEmitter<Array<ResultFilterCategory>>(),
      close: new EventEmitter<void>(),
    };

    const componentCreatorServiceStub = MockService(ComponentCreatorService, {
      loadComponent() {
        return EMPTY;
      },
    });

    const searchProviderFacadeStub = MockService(SearchProviderFacade, {
      selectedSearchProvider$: EMPTY,
    });

    const resultFilterFacadeStub = MockService(ResultFilterFacade, {
      filterCategories$: EMPTY,
      selectedFilterCategories$: EMPTY,
      isPanelOpen$: EMPTY,
      isResultFiltersLoading$: EMPTY,
      closeResultFilterPanel() {},
      loadResultFilters() {},
    });

    TestBed.configureTestingModule({
      declarations: [ResultFilterPanelComponent, ContentHostDirective],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: ResultFilterFacade, useFactory: () => resultFilterFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(ResultFilterPanelComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load the result filter panel component for the currently selected provider', () => {
    const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
    searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });

    const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jest
      .fn()
      .mockName('loadComponent')
      .mockReturnValue(of(resultFilterComponentMock));

    // Act
    const fixture = TestBed.createComponent(ResultFilterPanelComponent);
    fixture.detectChanges();

    // Assert
    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      expect.any(ContentHostDirective),
      '1',
      'resultFilter'
    );
  });

  it('should load the result filters', () => {
    const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
    searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });

    const resultFilterFacade = TestBed.inject(ResultFilterFacade);
    jest.spyOn(resultFilterFacade, 'loadResultFilters');

    const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jest
      .fn()
      .mockName('loadComponent')
      .mockReturnValue(of(resultFilterComponentMock));

    // Act
    const fixture = TestBed.createComponent(ResultFilterPanelComponent);
    fixture.detectChanges();

    // Assert
    expect(resultFilterFacade.loadResultFilters).toHaveBeenCalled();
  });

  describe('Result Filter Panel Component Inputs', () => {
    describe('Filter Categories', () => {
      it('should show the filter categories and set filter items to unselected if there are no filters applied', () => {
        const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

        const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
        componentCreatorService.loadComponent = () => of(resultFilterComponentMock);

        const resultFilterFacade = TestBed.inject(ResultFilterFacade);
        resultFilterFacade.filterCategories$ = of([
          { filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] },
        ]);
        resultFilterFacade.selectedFilterCategories$ = of([]);

        const fixture = TestBed.createComponent(ResultFilterPanelComponent);
        fixture.detectChanges();

        expect(resultFilterComponentMock.filterCategories).toEqual([
          {
            filterKey: 'productClass',
            filterTitle: 'Item Type',
            filterItems: [{ description: 'cable', isSelected: false }],
          },
        ]);
      });

      it('should show the filter categories and set filter items to selected if the filters are applied', () => {
        const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

        const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
        componentCreatorService.loadComponent = () => of(resultFilterComponentMock);

        const resultFilterFacade = TestBed.inject(ResultFilterFacade);
        resultFilterFacade.filterCategories$ = of([
          { filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable', 'wire'] },
        ]);
        resultFilterFacade.selectedFilterCategories$ = of([
          { filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] },
        ]);

        const fixture = TestBed.createComponent(ResultFilterPanelComponent);
        fixture.detectChanges();

        expect(resultFilterComponentMock.filterCategories).toEqual([
          {
            filterKey: 'productClass',
            filterTitle: 'Item Type',
            filterItems: [
              { description: 'cable', isSelected: true },
              { description: 'wire', isSelected: false },
            ],
          },
        ]);
      });
    });

    describe('Busy spinner', () => {
      it(`should show busy spinner when result filters are loading`, () => {
        const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });
        const resultFilterFacade = TestBed.inject(ResultFilterFacade);
        resultFilterFacade.filterCategories$ = of([]);
        resultFilterFacade.isResultFiltersLoading$ = of(true);
        const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
        componentCreatorService.loadComponent = jest
          .fn()
          .mockName('loadComponent')
          .mockReturnValue(of(resultFilterComponentMock));

        // Act
        const fixture = TestBed.createComponent(ResultFilterPanelComponent);
        fixture.detectChanges();

        // Assert
        expect(resultFilterComponentMock.isLoading).toBeTruthy();
      });

      it(`should not show busy spinner when result filters are loaded`, () => {
        const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });
        const resultFilterFacade = TestBed.inject(ResultFilterFacade);
        resultFilterFacade.filterCategories$ = of([]);
        resultFilterFacade.isResultFiltersLoading$ = of(false);
        const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
        componentCreatorService.loadComponent = jest
          .fn()
          .mockName('loadComponent')
          .mockReturnValue(of(resultFilterComponentMock));

        // Act
        const fixture = TestBed.createComponent(ResultFilterPanelComponent);
        fixture.detectChanges();

        // Assert
        expect(resultFilterComponentMock.isLoading).toBeFalsy();
      });
    });
  });

  describe('Result Filter Panel Component Outputs', () => {
    it('should apply result filters when component emit apply result filters action', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      jest.spyOn(resultFilterFacade, 'resultFiltersApplied');
      resultFilterFacade.filterCategories$ = of([]);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultFilterComponentMock);

      const fixture = TestBed.createComponent(ResultFilterPanelComponent);
      fixture.detectChanges();

      // Act
      resultFilterComponentMock.resultFiltersApplied.emit([
        {
          filterKey: 'productClass',
          filterTitle: 'Item Type',
          filterItems: [{ description: 'cable', isSelected: true }],
        },
      ]);

      // Assert
      expect(resultFilterFacade.resultFiltersApplied).toHaveBeenCalledWith([
        {
          filterKey: 'productClass',
          filterTitle: 'Item Type',
          filterItems: ['cable'],
        },
      ]);
    });

    it('should close result filter panel when component emit close action', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      jest.spyOn(resultFilterFacade, 'closeResultFilterPanel');
      resultFilterFacade.filterCategories$ = of([]);

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(resultFilterComponentMock);

      const fixture = TestBed.createComponent(ResultFilterPanelComponent);
      fixture.detectChanges();

      // Act
      resultFilterComponentMock.close.emit();

      // Assert
      expect(resultFilterFacade.closeResultFilterPanel).toHaveBeenCalled();
    });
  });
});
