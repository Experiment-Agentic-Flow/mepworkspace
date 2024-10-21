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
import { PopupType, SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { BehaviorSubject } from 'rxjs';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('HomePageComponent', () => {
  let component: HomePageComponent;
  let fixture: ComponentFixture<HomePageComponent>;
  let router: Router;
  let popupControlService: PopupControlService;
  let showPopupSubject = new BehaviorSubject<boolean>(false);
  let dataSubject = new BehaviorSubject<any>(null);

  showPopupSubject = new BehaviorSubject<boolean>(false);
  dataSubject = new BehaviorSubject<any>(null);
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

  const storeStub = {
    select() {},
  };

  const popupControlServiceMock = {
    showDisclaimerPopup: showPopupSubject.asObservable(),
    data: dataSubject.asObservable(),
    switchPopup: jest.fn(),
    setData: jest.fn(),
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
        { provide: Router, useValue: routerStub },
        { provide: Store, useFactory: () => storeStub },
        { provide: PopupControlService, useValue: popupControlServiceMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    popupControlService = TestBed.inject(PopupControlService);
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

  it('should show disclaimer popup', () => {
    component.showDisclaimerPopup();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.Disclaimer);
    expect(popupControlService.setData).toHaveBeenCalledWith(null);
  });

  it('should call showDisclaimerPopup method', () => {
    const spy = jest.spyOn(component, 'showDisclaimerPopup');

    component.handleDisclaimerClick();

    expect(spy).toHaveBeenCalled();
  });
});
