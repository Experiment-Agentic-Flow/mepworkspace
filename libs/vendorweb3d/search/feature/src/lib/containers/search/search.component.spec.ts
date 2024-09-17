import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchComponent } from './search.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { of } from 'rxjs';
import { MockComponent, MockService } from 'ng-mocks';
import { GeneralPageHeaderComponent } from '../../components/general-page-header.component';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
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

  beforeEach(async () => {
    const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
      searchBreadcrumbs$: of([]),
      toggleTreeView$: of(true),
      setSearchBreadcrumbs: jest.fn(),
      searchBreadcrumbsChanged: jest.fn(),
      allProducts$: of(PRODUCTS_OBJECT),
    });

    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MepSpinnerDirectiveStub],
      declarations: [SearchComponent, MockComponent(MepBreadcrumbComponent), GeneralPageHeaderComponent],
      providers: [
        {
          provide: Vendorweb3dSearchFacade,
          useFactory: () => searchFacadeStub,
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
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  it('should change start from', () => {
    component.onLoadNextProducts();
    expect(component.startFrom).toEqual(component.productListConfig.perPage);
  });

  it('should load products', () => {
    component.loadItems();
    expect(component.items).toEqual(PRODUCTS_OBJECT.items);
  });
});
