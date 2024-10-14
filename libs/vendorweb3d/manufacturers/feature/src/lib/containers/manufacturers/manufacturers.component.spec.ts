import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManufacturersComponent } from './manufacturers.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { Vendorweb3dManufacturersFacade } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Store } from '@ngrx/store';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('ManufacturerComponent', () => {
  let component: ManufacturersComponent;
  let fixture: ComponentFixture<ManufacturersComponent>;
  let searchFacade: Vendorweb3dSearchFacade;
  let manufacturersFacade: Vendorweb3dManufacturersFacade;
  const routerStub: Router = <any>{
    navigateByUrl() {},
  };

  const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
    loadProducts: jest.fn(),
  });

  const manufacturersFacadeStub = MockService(Vendorweb3dManufacturersFacade, {
    loadManufacturersData: jest.fn(),
  });

  const storeStub = {
    select() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ManufacturersComponent,
        MepSpinnerDirectiveStub,
      ],
      providers: [
        { provide: Vendorweb3dSearchFacade, useFactory: () => searchFacadeStub },
        { provide: Vendorweb3dManufacturersFacade, useFactory: () => manufacturersFacadeStub },
        { provide: Store, useFactory: () => storeStub },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ManufacturersComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    manufacturersFacade = TestBed.inject(Vendorweb3dManufacturersFacade);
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
