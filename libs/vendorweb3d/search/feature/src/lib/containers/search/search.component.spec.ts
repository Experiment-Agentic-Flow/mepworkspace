import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchComponent } from './search.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { of, Subject } from 'rxjs';
import { GeneralPageHeaderComponent } from '../../components/general-page-header/general-page-header.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SearchService } from '../../services/search.service';
import { Schedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';
import { ProductsGridComponent } from '../../components/product-grid/products-grid.component';
import { PRODUCTS_OBJECT } from '@hcworkspace/vendorweb3d/shared/model';
import { ActivatedRoute } from '@angular/router';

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
      toggleTreeView$: of(true),
      selectSchedule$: selectSchedule$.asObservable(),
      allProducts$: of(PRODUCTS_OBJECT),
      resetToggleTreeView: jest.fn(),
      toggleTreeView: jest.fn(),
      loadProducts: jest.fn(),
      clearSearchResults: jest.fn(),
      setFilters: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      declarations: [SearchComponent, GeneralPageHeaderComponent, ProductsGridComponent, MepSpinnerDirectiveStub],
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
        {
          provide: ActivatedRoute,
          useValue: {
            queryParams: of({ showCategories: true }),
          },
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
    const schedule: Schedule = { schedulePath: 'ABB\\test' } as Schedule;
    selectSchedule$.next(schedule);

    expect(searchService.loadSchedule).toHaveBeenCalledWith('ABB\\test');
  });

  it('should unsubscribe from selectSchedule$ on destroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe'], 'next');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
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
  });

  it('should start searching and call "loadItems" if searchQuery is not empty string', () => {
    const clearSearchSpy = jest.spyOn(searchFacade, 'clearSearchResults');
    const loadItemsSpy = jest.spyOn(component, 'loadItems');

    const searchQuery = 'test';

    component.startSearchProcess(searchQuery);

    expect(loadItemsSpy).toHaveBeenCalled();
    expect(clearSearchSpy).toHaveBeenCalled();
  });

  //////
  it('should toggle tree view based on query params', () => {
    const toggleTreeViewSpy = jest.spyOn(searchFacade, 'toggleTreeView');
    fixture.detectChanges();
    expect(toggleTreeViewSpy).toHaveBeenCalledWith(true);
  });
});
