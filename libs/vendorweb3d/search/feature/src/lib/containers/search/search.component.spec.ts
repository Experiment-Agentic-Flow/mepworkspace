import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchComponent } from './search.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { EMPTY, of } from 'rxjs';
import { MockComponent, MockService } from 'ng-mocks';
import { GeneralPageHeaderComponent } from '../../components/general-page-header.component';
import { ProductsGridComponent } from '../../components/product-grid/products-grid.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;

  beforeEach(async () => {
    const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
      searchBreadcrumbs$: EMPTY,
    });
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MepSpinnerDirectiveStub],
      declarations: [SearchComponent, MockComponent(MepBreadcrumbComponent), GeneralPageHeaderComponent, ProductsGridComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        {
          provide: Vendorweb3dSearchFacade,
          useFactory: () => searchFacadeStub,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set breadcrumbs on init', () => {
    const setBreadcrumbsSpy = jest.spyOn(component, 'setBreadcrumbs');
    component.ngOnInit();
    expect(setBreadcrumbsSpy).toHaveBeenCalled();
  });

  it('should change breadcrumbs', () => {
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    jest.spyOn(searchFacade, 'searchBreadcrumbsChanged');

    fixture.componentInstance.onBreadcrumbChange(2);

    expect(searchFacade.searchBreadcrumbsChanged).toHaveBeenCalled();
  });
});
