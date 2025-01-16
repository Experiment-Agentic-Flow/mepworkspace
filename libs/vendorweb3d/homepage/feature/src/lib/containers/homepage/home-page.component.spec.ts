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
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import {
  CATEGORIES_PAGE_SIZE_DEFAULT,
  CATEGORIES_PAGE_SIZE_ULTRA,
  MANUFACTURERS_PAGE_SIZE_DEFAULT,
  MANUFACTURERS_PAGE_SIZE_ULTRA,
  ULTRA_RESOLUTION,
  WIDE_RESOLUTION,
} from '@hcworkspace/vendorweb3d/homepage/model';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('HomePageComponent', () => {
  let component: HomePageComponent;
  let fixture: ComponentFixture<HomePageComponent>;
  let router: Router;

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

  const routerStub = { navigateByUrl: jest.fn() };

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
        { provide: Router, useValue: routerStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to search page with searchKey and mode when searchKey is not empty', () => {
    const searchKey = 'test';
    component.startSearchProcess(searchKey);
    expect(router.navigateByUrl).toHaveBeenCalledWith(`/search?searchKey=${searchKey}&mode=${SearchViewModes.Filter}`);
  });

  it('should not navigate when searchKey is empty', () => {
    const searchKey = ' ';
    component.startSearchProcess(searchKey);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should set page size with ultra parameters', () => {
    jest.spyOn(component, 'setPageSize');
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 2560 });
    component.ngOnInit();
    expect(component.setPageSize).toHaveBeenCalledWith(MANUFACTURERS_PAGE_SIZE_ULTRA, CATEGORIES_PAGE_SIZE_ULTRA);
  });

  it('should not call method set page size', () => {
    jest.spyOn(component, 'setPageSize');
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1920 });
    component.ngOnInit();
    expect(component.setPageSize).not.toHaveBeenCalled();
  });

  it('should set page size with default parameters on window resize default resolution', () => {
    jest.spyOn(component, 'setPageSize');
    jest.spyOn(component, 'loadItems');

    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
    jest.useFakeTimers();
    const resizeEvent = new Event('resize');

    component.onWindowChange();
    component.screenWidth = ULTRA_RESOLUTION;
    window.dispatchEvent(resizeEvent);
    jest.advanceTimersByTime(400);

    expect(component.setPageSize).toHaveBeenCalledWith(MANUFACTURERS_PAGE_SIZE_DEFAULT, CATEGORIES_PAGE_SIZE_DEFAULT);
    expect(component.loadItems).toHaveBeenCalled();

    jest.useRealTimers();
  });

  it('should set page size with default parameters on window resize ultra resolution', () => {
    jest.spyOn(component, 'setPageSize');
    jest.spyOn(component, 'loadItems');

    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: ULTRA_RESOLUTION });
    jest.useFakeTimers();
    const resizeEvent = new Event('resize');

    component.onWindowChange();
    component.screenWidth = WIDE_RESOLUTION;
    window.dispatchEvent(resizeEvent);
    jest.advanceTimersByTime(400);

    expect(component.setPageSize).toHaveBeenCalledWith(MANUFACTURERS_PAGE_SIZE_ULTRA, CATEGORIES_PAGE_SIZE_ULTRA);
    expect(component.loadItems).toHaveBeenCalled();

    jest.useRealTimers();
  });
});
