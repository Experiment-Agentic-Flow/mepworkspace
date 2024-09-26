import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManufacturersComponent } from './manufacturers.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';
import { MockService } from 'ng-mocks';
import { GeneralPageHeaderComponent } from '../general-page-header/general-page-header.component';
import { ProductsGridComponent } from '../product-grid/products-grid.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('ManufacturerComponent', () => {
  let component: ManufacturersComponent;
  let fixture: ComponentFixture<ManufacturersComponent>;
  let searchFacade: Vendorweb3dSearchFacade;
  const routerStub: Router = <any>{
    navigateByUrl() {},
  };

  const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
    loadProducts: jest.fn(),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ManufacturersComponent,
        GeneralPageHeaderComponent,
        ProductsGridComponent,
        MepSpinnerDirectiveStub,
      ],
      providers: [
        { provide: Vendorweb3dSearchFacade, useFactory: () => searchFacadeStub },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ManufacturersComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not call "loadProducts" if searchQuery is empty string', () => {
    const loadProductsSpy = jest.spyOn(searchFacade, 'loadProducts');
    const navigateByUrlSpy = jest.spyOn(routerStub, 'navigateByUrl');

    const searchQuery = ' ';

    component.startSearchProcess(searchQuery);

    expect(loadProductsSpy).not.toHaveBeenCalled();
    expect(navigateByUrlSpy).not.toHaveBeenCalled();
  })

  it('should call "loadProducts" if searchQuery is not empty string', () => {
    const loadProductsSpy = jest.spyOn(searchFacade, 'loadProducts');
    const navigateByUrlSpy = jest.spyOn(routerStub, 'navigateByUrl');

    const searchQuery = 'test';

    component.startSearchProcess(searchQuery);

    expect(loadProductsSpy).toHaveBeenCalled();
    expect(navigateByUrlSpy).toHaveBeenCalled();
  })
});
