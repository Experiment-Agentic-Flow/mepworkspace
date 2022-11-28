import { TestBed, waitForAsync } from '@angular/core/testing';
import { ResultFilterFacade, SearchProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { IAppliedResultFilterPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { AppliedResultFilterPanelComponent } from './applied-result-filter-panel.component';

describe('AppliedResultFilterPanelComponent', () => {
  let appliedResultFilterComponentMock: IAppliedResultFilterPanelComponent;

  beforeEach(waitForAsync(() => {
    appliedResultFilterComponentMock = {
      appliedResultFilters: [],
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

    TestBed.configureTestingModule({
      declarations: [AppliedResultFilterPanelComponent, ContentHostDirective],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: ResultFilterFacade, useFactory: () => resultFilterFacadeStub },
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
    componentCreatorService.loadComponent = jasmine
      .createSpy('loadComponent')
      .and.returnValue(of(appliedResultFilterComponentMock));

    // Act
    const fixture = TestBed.createComponent(AppliedResultFilterPanelComponent);
    fixture.detectChanges();

    // Assert
    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      jasmine.any(ContentHostDirective),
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
          filterCategory: 'productClass',
          filterId: '2',
          filterValue: 'cable',
        },
        {
          filterCategory: 'manufacturerName',
          filterId: '1',
          filterValue: 'manufacturer1',
        },
      ]);
    });
  });
});
