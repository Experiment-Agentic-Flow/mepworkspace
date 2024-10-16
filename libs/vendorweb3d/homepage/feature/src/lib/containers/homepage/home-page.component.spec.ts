import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePageComponent } from './home-page.component';
import { HomePageHeaderComponent } from '../../components/home-page-header/home-page-header.component';
import { HomePageFooterComponent } from '../../components/home-page-footer/home-page-footer.component';
import { HomePageContentComponent } from '../../components/home-page-content/home-page-content.component';
import { HomePageBannerComponent } from '../../components/home-page-banner/home-page-banner.component';
import { SearchBarComponent } from '../../../../../../shared/feature/src/lib/components/search-bar/search-bar.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';
import { MockComponent, MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { Vendorweb3dManufacturersFacade } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Vendorweb3dHomePageFacade } from '@hcworkspace/vendorweb3d/homepage/data-access';
import { Store } from '@ngrx/store';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('HomePageComponent', () => {
  let component: HomePageComponent;
  let fixture: ComponentFixture<HomePageComponent>;
  let searchFacade: Vendorweb3dSearchFacade;
  let manufacturersFacade: Vendorweb3dManufacturersFacade;
  let homePageFacade: Vendorweb3dHomePageFacade;

  const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
    clearSearchResults: jest.fn(),
    loadProducts: jest.fn(),
  });

  const manufacturersFacadeStub = MockService(Vendorweb3dManufacturersFacade, {
    loadManufacturersData: jest.fn(),
  });

  const homePageFacadeStub = MockService(Vendorweb3dHomePageFacade, {
    loadCategoriesData: jest.fn(),
  });

  const routerStub: Router = <any>{
    navigateByUrl() {},
  };

  const storeStub = {
    select() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [],
      declarations: [
        HomePageComponent,
        MepSpinnerDirectiveStub,
        MockComponent(HomePageHeaderComponent),
        MockComponent(HomePageFooterComponent),
        MockComponent(HomePageContentComponent),
        MockComponent(SearchBarComponent),
        MockComponent(HomePageBannerComponent),
      ],
      providers: [
        { provide: Vendorweb3dSearchFacade, useFactory: () => searchFacadeStub },
        { provide: Vendorweb3dManufacturersFacade, useFactory: () => manufacturersFacadeStub },
        { provide: Vendorweb3dHomePageFacade, useFactory: () => homePageFacadeStub },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
        { provide: Store, useFactory: () => storeStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    manufacturersFacade = TestBed.inject(Vendorweb3dManufacturersFacade);
    homePageFacade = TestBed.inject(Vendorweb3dHomePageFacade);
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
  });

  it('should call "loadProducts" if searchQuery is not empty string', () => {
    const loadProductsSpy = jest.spyOn(searchFacade, 'loadProducts');
    const navigateByUrlSpy = jest.spyOn(routerStub, 'navigateByUrl');

    const searchQuery = 'test';

    component.startSearchProcess(searchQuery);

    expect(loadProductsSpy).toHaveBeenCalled();
    expect(navigateByUrlSpy).toHaveBeenCalled();
  });
});
