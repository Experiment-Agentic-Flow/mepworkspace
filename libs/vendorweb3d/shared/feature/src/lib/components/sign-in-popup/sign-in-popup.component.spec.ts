import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SignInPopupComponent } from './sign-in-popup.component';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';
import { Router } from '@angular/router';
import { Vendorweb3dGuestTermsFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { of } from 'rxjs';
import { GuestTermsService } from '../../services/guest-terms/guest-terms.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('SignInPopupComponent', () => {
  let component: SignInPopupComponent;
  let fixture: ComponentFixture<SignInPopupComponent>;
  let popupControlService: PopupControlService;
  let guestTermsFacade: Vendorweb3dGuestTermsFacade;
  let guestTermsService: GuestTermsService;
  let router: Router;
  let authFacade: MepAuthenticateFacade;
  let licenseFacade: LicenseFacade;

  beforeEach(async () => {
    const popupControlServiceMock = {
      switchPopup: jest.fn(),
    };

    const routerMock = {
      navigate: jest.fn(),
    };

    const mockAuthFacade = {
      validAuthentication$: of(true),
      logout: jest.fn(),
    };

    const mockLicenseFacade = {
      licenseCheckedOut$: of(true),
    };

    const guestTermsFacadeStub = {
      acceptedGuestTerms$: of(false),
    };

    const guestTermsServiceStub = {
      setTermsPopupType: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [SignInPopupComponent],
      imports: [DxPopupModule, DxButtonModule],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: Vendorweb3dGuestTermsFacade, useValue: guestTermsFacadeStub },
        { provide: GuestTermsService, useValue: guestTermsServiceStub },
        { provide: MepAuthenticateFacade, useValue: mockAuthFacade },
        { provide: Router, useValue: routerMock },
        { provide: LicenseFacade, useValue: mockLicenseFacade },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SignInPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    guestTermsFacade = TestBed.inject(Vendorweb3dGuestTermsFacade);
    guestTermsService = TestBed.inject(GuestTermsService);
    router = TestBed.inject(Router);
    licenseFacade = TestBed.inject(LicenseFacade);
    authFacade = TestBed.inject(MepAuthenticateFacade);
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should close the popup when closePopup is called', () => {
    component.closePopup();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.SignIn);
  });

  it('should navigate to login when login is called and user is not authenticated', () => {
    authFacade.validAuthentication$ = of(false);
    component.ngOnInit();
    component.login();

    expect(router.navigate).toHaveBeenCalledWith(['login']);
  });

  it('should log out when login is called, user is authenticated, but has no license', () => {
    authFacade.validAuthentication$ = of(true);
    licenseFacade.licenseCheckedOut$ = of(false);
    component.ngOnInit();
    component.login();

    expect(authFacade.logout).toHaveBeenCalled();
  });

  it('should handle guest flow acceptedGuestTerms = true', () => {
    guestTermsFacade.acceptedGuestTerms$ = of(true);
    component.handleGuestFlow();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.SignIn);
  });

  it('should handle guest flow acceptedGuestTerms = false', () => {
    guestTermsFacade.acceptedGuestTerms$ = of(false);
    component.handleGuestFlow();

    expect(guestTermsService.setTermsPopupType).toHaveBeenCalledWith(PopupType.SignIn);
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.Guest);
  });
});
