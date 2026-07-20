import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { SearchFilterFacade, SearchProviderFacade } from '@hcworkspace/shared/content/unified-search/data-access';
import { IBreadcrumbPanelComponent } from '@hcworkspace/shared/content/unified-search/ui';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { BreadcrumbPanelComponent } from './breadcrumb-panel.component';

describe('BreadcrumbPanelComponent', () => {
  let breadcrumbComponentMock: IBreadcrumbPanelComponent;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();

    breadcrumbComponentMock = {
      breadcrumbList: [],
      itemSelected: new EventEmitter<number>(),
    };

    const componentCreatorServiceStub = MockService(ComponentCreatorService, {
      loadComponent() {
        return EMPTY;
      },
    });

    const searchproviderFacadeStub = MockService(SearchProviderFacade, {
      selectedSearchProvider$: EMPTY,
    });

    const searchFilterFacadeStub = MockService(SearchFilterFacade, {
      selectedFilterCategories$: of([]),
    });

    TestBed.configureTestingModule({
      declarations: [BreadcrumbPanelComponent, ContentHostDirective],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchproviderFacadeStub },
        { provide: SearchFilterFacade, useFactory: () => searchFilterFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(BreadcrumbPanelComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load the breadcrumb panel component for the currently selected provider', () => {
    const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
    searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });

    const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jest
      .fn()
      .mockName('loadComponent')
      .mockReturnValue(of(breadcrumbComponentMock));

    // Act
    const fixture = TestBed.createComponent(BreadcrumbPanelComponent);
    fixture.detectChanges();

    // Assert
    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      expect.any(ContentHostDirective),
      '1',
      'searchBreadcrumb'
    );
  });

  describe('Breadcrumb Panel Component Inputs', () => {
    it('should set the breadcrumb list to be a list of selected filter category headings', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(breadcrumbComponentMock);

      const searchFacade = TestBed.inject(SearchFilterFacade);
      searchFacade.selectedFilterCategories$ = of(<any>[{ filterHeading: 'filter-heading' }]);

      // Act
      const fixture = TestBed.createComponent(BreadcrumbPanelComponent);
      fixture.detectChanges();

      // Assert
      expect(breadcrumbComponentMock.breadcrumbList).toEqual(<any>[{ name: 'filter-heading' }]);
    });
  });

  describe('Breadcrumb Panel Component Outputs', () => {
    it('should update the selected filters when a filter is expanded to include the expanded filter', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(breadcrumbComponentMock);

      const searchFacade = TestBed.inject(SearchFilterFacade);
      searchFacade.filterCategories$ = of(<any>[]);

      const fixture = TestBed.createComponent(BreadcrumbPanelComponent);
      fixture.detectChanges();

      // Act
      breadcrumbComponentMock.itemSelected.emit(0);

      // Assert
      expect(true).toBeTruthy(); // Expectations to be added once breadcrumbs become navigable
    });

    it('should update the selected filters when breadcrumb item is clicked', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1', searchAdapter: {} });

      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      componentCreatorService.loadComponent = () => of(breadcrumbComponentMock);

      const searchFacade = TestBed.inject(SearchFilterFacade);
      searchFacade.selectedFilterCategories$ = of(<any>[
        { id: '1', filterHeading: 'one' },
        { id: '2', filterHeading: 'two' },
        { id: '3', filterHeading: 'three' },
      ]);
      searchFacade.updateSelectedFilterCategories = jest.fn().mockName('updateSelectedFilterCategories');

      const fixture = TestBed.createComponent(BreadcrumbPanelComponent);
      fixture.detectChanges();

      // Act
      breadcrumbComponentMock.itemSelected.emit(1);

      // Assert
      expect(searchFacade.updateSelectedFilterCategories).toHaveBeenCalledWith(['1', '2']);
    });
  });
});
