import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePageHeaderComponent } from './home-page-header.component';
import { EnvironmentsService, PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

describe('HomePageHeaderComponent', () => {
  let component: HomePageHeaderComponent;
  let fixture: ComponentFixture<HomePageHeaderComponent>;
  let popupControlService: PopupControlService;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let router: Router;
  let downloadFilesFacade: Vendorweb3dDownloadFilesFacade;
  let licenseFacade: LicenseFacade;

  beforeEach(async () => {
    const popupControlServiceMock = {
      switchPopup: jest.fn(),
    };

    const mepAuthenticateFacadeMock = {
      validAuthentication$: of(false),
    };

    const mockLicenseFacade = {
      licenseCheckedOut$: of(true),
    };

    const downloadFilesFacadeMock = MockService(Vendorweb3dDownloadFilesFacade, {
      downloadsList$: of({ items: [], screenType: '', addedItemsCount: null  }),
    });

    const routerMock = {
      navigate: jest.fn(),
    };

    const mockEnvironmentService = {
      isNotProduction: jest.fn(),
      isQA: jest.fn()
    };

    await TestBed.configureTestingModule({
      declarations: [HomePageHeaderComponent],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacadeMock },
        { provide: Router, useValue: routerMock },
        { provide: Vendorweb3dDownloadFilesFacade, useValue: downloadFilesFacadeMock },
        { provide: LicenseFacade, useValue: mockLicenseFacade },
        { provide: EnvironmentsService, useValue: mockEnvironmentService },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePageHeaderComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    router = TestBed.inject(Router);
    downloadFilesFacade = TestBed.inject(Vendorweb3dDownloadFilesFacade);
    licenseFacade = TestBed.inject(LicenseFacade);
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

  it('should set hasExtendedAccess to false initially', () => {
    expect(component.hasExtendedAccess).toBe(false);
  });

  it('should navigate to login when login is called', () => {
    component.login();

    expect(router.navigate).toHaveBeenCalledWith(['login']);
  });

  it('should set hasExtendedAccess to true if is authenticated and has license', () => {
    mepAuthenticateFacade.validAuthentication$ = of(true);

    component.ngOnInit();

    expect(component.hasExtendedAccess).toBe(true);
  });
});
