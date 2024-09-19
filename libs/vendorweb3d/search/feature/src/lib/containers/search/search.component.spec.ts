import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchComponent } from './search.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { of, Subject } from 'rxjs';
import { MockComponent, MockService } from 'ng-mocks';
import { GeneralPageHeaderComponent } from '../../components/general-page-header/general-page-header.component';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SearchService } from '../../services/search.service';
import { Schedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';
import { ProductsGridComponent } from '../../components/product-grid/products-grid.component';
import { PRODUCTS_OBJECT } from '@hcworkspace/vendorweb3d/shared/model';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;
  let searchFacade: Vendorweb3dSearchFacade;
  let searchService: SearchService;
  const selectSchedule$ = new Subject<Schedule>();
  const searchServiceStub = {
    loadTreeData: jest.fn(),
    loadSchedule: jest.fn(),
  };

  beforeEach(async () => {
    const searchFacadeStub = {
      searchBreadcrumbs$: of([]),
      toggleTreeView$: of(true),
      selectSchedule$: selectSchedule$.asObservable(),
      allProducts$: of(PRODUCTS_OBJECT),
      setSearchBreadcrumbs: jest.fn(),
      searchBreadcrumbsChanged: jest.fn(),
      resetToggleTreeView: jest.fn(),
      loadProducts: jest.fn(),
      clearSearchResults: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      declarations: [
        SearchComponent,
        MockComponent(MepBreadcrumbComponent),
        GeneralPageHeaderComponent,
        ProductsGridComponent,
        MepSpinnerDirectiveStub,
      ],
      providers: [
        {
          provide: Vendorweb3dSearchFacade,
          useValue: searchFacadeStub,
        },
        {
          provide: SearchService,
          useValue: searchServiceStub,
        },
        {
          provide: ENVIRONMENT_TYPE,
          useValue: 'dev',
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    searchService = TestBed.inject(SearchService);
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call loadTreeData on init', () => {
    expect(searchService.loadTreeData).toHaveBeenCalled();
  });

  it('should call loadSchedule when selectSchedule$ emits', () => {
    const schedule: Schedule = { id: 'test-id' } as Schedule;
    selectSchedule$.next(schedule);

    expect(searchService.loadSchedule).toHaveBeenCalledWith('test-id');
  });

  it('should unsubscribe from selectSchedule$ on destroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe'], 'next');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should initialize with correct observables and set breadcrumbs', () => {
    expect(component.breadCrumbs$).toBe(searchFacade.searchBreadcrumbs$);
    expect(component.toggleTreeView$).toBe(searchFacade.toggleTreeView$);

    const setBreadcrumbsSpy = jest.spyOn(component, 'setBreadcrumbs');
    component.ngOnInit();
    expect(setBreadcrumbsSpy).toHaveBeenCalled();
  });

  it('should call setSearchBreadcrumbs with correct value', () => {
    const expectedBreadcrumbs: Breadcrumb[] = [
      { id: 'homePage', name: 'Home Page', path: '/homePage' },
      { id: 'categories', name: 'Categories', path: '/search' },
    ];

    component.setBreadcrumbs();

    expect(searchFacade.setSearchBreadcrumbs).toHaveBeenCalledWith(expectedBreadcrumbs);
  });

  it('should call searchBreadcrumbsChanged on breadcrumb change', () => {
    const breadcrumbId = 2;

    component.onBreadcrumbChange(breadcrumbId);

    expect(searchFacade.searchBreadcrumbsChanged).toHaveBeenCalledWith(breadcrumbId);
  });

  it('should call setBreadcrumbs during ngOnInit', () => {
    const setBreadcrumbsSpy = jest.spyOn(component, 'setBreadcrumbs');
    component.ngOnInit();
    expect(setBreadcrumbsSpy).toHaveBeenCalled();
  });

  it('should call searchFacade.searchBreadcrumbsChanged with correct value on breadcrumb change', () => {
    const breadcrumbId = 3;
    component.onBreadcrumbChange(breadcrumbId);
    expect(searchFacade.searchBreadcrumbsChanged).toHaveBeenCalledWith(breadcrumbId);
  });
  it('should change start from', () => {
    component.onLoadNextProducts();
    expect(component.startFrom).toEqual(component.productListConfig.perPage);
  });

  it('should load products', () => {
    component.loadItems();
    expect(component.items).toEqual(PRODUCTS_OBJECT.items);
  });

  it('should not start searching and not call "loadItems" if searchQuery is empty string', () => {
    const clearSearchSpy = jest.spyOn(searchFacade, 'clearSearchResults');
    const loadItemsSpy = jest.spyOn(component, 'loadItems');

    const searchQuery = ' ';

    component.startSearchProcess(searchQuery);

    expect(clearSearchSpy).not.toHaveBeenCalled();
    expect(loadItemsSpy).not.toHaveBeenCalled();
  })

  it('should start searching and call "loadItems" if searchQuery is not empty string', () => {
    const clearSearchSpy = jest.spyOn(searchFacade, 'clearSearchResults');
    const loadItemsSpy = jest.spyOn(component, 'loadItems');

    const searchQuery = 'test';

    component.startSearchProcess(searchQuery);

    expect(loadItemsSpy).toHaveBeenCalled();
    expect(clearSearchSpy).toHaveBeenCalled();
  })
});
