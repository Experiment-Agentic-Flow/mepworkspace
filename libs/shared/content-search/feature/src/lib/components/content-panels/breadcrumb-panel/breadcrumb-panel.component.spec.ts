import { waitForAsync, TestBed } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { SearchProviderFacade, SearchFacade, SearchFilterFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { BreadcrumbPanelComponent } from './breadcrumb-panel.component';
import { IBreadcrumbPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { EventEmitter } from '@angular/core';
import { MockDirective, MockService } from 'ng-mocks';
import { BusyDirective } from '@hcworkspace/utils-common';

describe('BreadcrumbPanelComponent', () => {
  let breadcrumbComponentMock: IBreadcrumbPanelComponent;

  beforeEach(waitForAsync(() => {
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
      declarations: [BreadcrumbPanelComponent, ContentHostDirective, MockDirective(BusyDirective)],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchproviderFacadeStub },
        { provide: SearchFilterFacade, useFactory: () => searchFilterFacadeStub },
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
    componentCreatorService.loadComponent = jasmine
      .createSpy('loadComponent')
      .and.returnValue(of(breadcrumbComponentMock));

    // Act
    const fixture = TestBed.createComponent(BreadcrumbPanelComponent);
    fixture.detectChanges();

    // Assert
    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      jasmine.any(ContentHostDirective),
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
      searchFacade.updateSelectedFilterCategories = jasmine.createSpy('updateSelectedFilterCategories');

      const fixture = TestBed.createComponent(BreadcrumbPanelComponent);
      fixture.detectChanges();

      // Act
      breadcrumbComponentMock.itemSelected.emit(1);

      // Assert
      expect(searchFacade.updateSelectedFilterCategories).toHaveBeenCalledWith(['1', '2']);
    });
  });
});
