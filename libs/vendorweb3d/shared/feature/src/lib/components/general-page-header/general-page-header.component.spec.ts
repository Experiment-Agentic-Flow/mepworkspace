import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GeneralPageHeaderComponent } from './general-page-header.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

describe('GeneralPageHeaderComponent', () => {
  let component: GeneralPageHeaderComponent;
  let fixture: ComponentFixture<GeneralPageHeaderComponent>;
  let popupControlService: PopupControlService;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let searchFacade: Vendorweb3dSearchFacade;
  let router: Router;
  let licenseFacade: LicenseFacade;

  beforeEach(async () => {
    const popupControlServiceMock = {
      switchPopup: jest.fn(),
    };

    const mepAuthenticateFacadeMock = {
      isAuthenticated$: of(true),
    };

    const mockLicenseFacade = {
      licenseCheckedOut$: of(true),
    };

    const searchFacadeMock = {
      downloadsList$: of([{ name: 'file1' }, { name: 'file2' }]),
    };

    const routerMock = {
      navigate: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [GeneralPageHeaderComponent],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacadeMock },
        { provide: Router, useValue: routerMock },
        { provide: Vendorweb3dSearchFacade, useValue: searchFacadeMock },
        { provide: LicenseFacade, useValue: mockLicenseFacade },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(GeneralPageHeaderComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    router = TestBed.inject(Router);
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

  it('should set isUserAuthenticated to true initially from facade', () => {
    expect(component.hasExtendedAccess).toBe(true);
  });

  it('should navigate to login when login is called', () => {
    component.login();
    expect(router.navigate).toHaveBeenCalledWith(['login']);
  });

  it('should update downloadListLength on init', () => {
    component.ngOnInit();
    expect(component.downloadListLength).toBe(2);
  });

  it('should clean up subscriptions on destroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
