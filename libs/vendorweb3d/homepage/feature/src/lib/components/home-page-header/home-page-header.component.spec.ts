import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePageHeaderComponent } from './home-page-header.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

describe('HomePageHeaderComponent', () => {
  let component: HomePageHeaderComponent;
  let fixture: ComponentFixture<HomePageHeaderComponent>;
  let popupControlService: PopupControlService;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let router: Router;
  let searchFacade: Vendorweb3dSearchFacade;

  beforeEach(async () => {
    const popupControlServiceMock = {
      switchPopup: jest.fn(),
    };

    const mepAuthenticateFacadeMock = {
      isAuthenticated$: of(false),
    };

    const searchFacadeMock = MockService(Vendorweb3dSearchFacade, {
      downloadsList$: of([])
    });

    const routerMock = {
      navigate: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [HomePageHeaderComponent],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacadeMock },
        { provide: Router, useValue: routerMock },
        { provide: Vendorweb3dSearchFacade, useValue: searchFacadeMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePageHeaderComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    router = TestBed.inject(Router);
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call switchPopup on popupControlService with correct parameters when openDownloadsPopup is called', () => {
    component.openDownloadsPopup();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.Downloads);
  });

  it('should call switchPopup on popupControlService with correct parameters when openSingInPopup is called', () => {
    component.openSingInPopup();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.SignIn);
  });

  it('should set isAuth to false initially', () => {
    expect(component.isAuth).toBe(false);
  });

  it('should navigate to login when login is called', () => {
    component.login();

    expect(router.navigate).toHaveBeenCalledWith(['login']);
  });
});
