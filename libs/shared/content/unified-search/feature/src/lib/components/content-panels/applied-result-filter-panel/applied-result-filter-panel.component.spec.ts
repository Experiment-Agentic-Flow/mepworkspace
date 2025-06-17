import { EventEmitter } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import {
  ResultFilterCategory,
  ResultFilterFacade,
  SearchFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { IAppliedResultFilterPanelComponent } from '@hcworkspace/shared/content/unified-search/ui';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { AppliedResultFilterPanelComponent } from './applied-result-filter-panel.component';

describe('AppliedResultFilterPanelComponent', () => {
  let appliedResultFilterComponentMock: IAppliedResultFilterPanelComponent;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();

    appliedResultFilterComponentMock = {
      appliedResultFilters: [],
      filterSelected: new EventEmitter<string>(),
      clearAllFilters: new EventEmitter<void>(),
      resultsTotalCount: 0,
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
      selectedFilterCategories$: EMPTY,
    });

    const searchFacadeStub = MockService(SearchFacade, {
      searchResults$: EMPTY,
    });

    TestBed.configureTestingModule({
      declarations: [AppliedResultFilterPanelComponent, ContentHostDirective],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: ResultFilterFacade, useFactory: () => resultFilterFacadeStub },
        { provide: SearchFacade, useFactory: () => searchFacadeStub },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(AppliedResultFilterPanelComponent);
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
      .mockReturnValue(of(appliedResultFilterComponentMock));

    // Act
    const fixture = TestBed.createComponent(AppliedResultFilterPanelComponent);
    fixture.detectChanges();

    // Assert
    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      expect.any(ContentHostDirective),
      '1',
      'appliedResultFilter'
    );
  });

  describe('Applied Result Filter Panel Component Inputs', () => {
    it('should show applied result filter categories', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(appliedResultFilterComponentMock);

      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.selectedFilterCategories$ = of([
        { filterKey: 'manufacturerName', filterTitle: 'Manufacturer', filterItems: ['manufacturer1'] },
        { filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] },
      ]);

      const fixture = TestBed.createComponent(AppliedResultFilterPanelComponent);
      fixture.detectChanges();

      expect(appliedResultFilterComponentMock.appliedResultFilters).toEqual([
        {
          filterKey: 'productClass',
          id: '2',
          filterText: 'cable',
        },
        {
          filterKey: 'manufacturerName',
          id: '1',
          filterText: 'manufacturer1',
        },
      ]);
    });

    it('should show results total count', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(appliedResultFilterComponentMock);

      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchResults$ = of([  { id: '1' }, { id: '2' }]);

      const fixture = TestBed.createComponent(AppliedResultFilterPanelComponent);
      fixture.detectChanges();

      expect(appliedResultFilterComponentMock.resultsTotalCount).toEqual(2);
    });
  });

  describe('Applied Result Filter Panel Component Outputs', () => {
    it('should clear the selected filter', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(appliedResultFilterComponentMock);

      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.selectedFilterCategories$ = of([
        { filterKey: 'manufacturerName', filterTitle: 'Manufacturer', filterItems: ['manufacturer1', 'manufacturer2'] },
      ] as ResultFilterCategory[]);

      const fixture = TestBed.createComponent(AppliedResultFilterPanelComponent);
      const spyFilters = jest.spyOn(resultFilterFacade, 'clearSelectedFilter');
      fixture.detectChanges();

      appliedResultFilterComponentMock.filterSelected.emit('1');

      expect(spyFilters).toHaveBeenCalled;
    });

    it('should clear all the filters', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(appliedResultFilterComponentMock);

      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.selectedFilterCategories$ = of([
        { filterKey: 'manufacturerName', filterTitle: 'Manufacturer', filterItems: ['manufacturer1', 'manufacturer2'] },
      ]);

      const fixture = TestBed.createComponent(AppliedResultFilterPanelComponent);
      const spy = jest.spyOn(resultFilterFacade, 'clearFiltersApplied');
      fixture.detectChanges();

      appliedResultFilterComponentMock.clearAllFilters.emit();

      expect(spy).toHaveBeenCalled;
    });
  });
});
