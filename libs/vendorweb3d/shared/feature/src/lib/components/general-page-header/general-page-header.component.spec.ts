import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GeneralPageHeaderComponent } from './general-page-header.component';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { EnvironmentsService } from '../../services/environments/environments.service';

describe('GeneralPageHeaderComponent', () => {
  let component: GeneralPageHeaderComponent;
  let fixture: ComponentFixture<GeneralPageHeaderComponent>;
  let popupControlService: PopupControlService;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let downloadFilesFacade: Vendorweb3dDownloadFilesFacade;
  let router: Router;
  let licenseFacade: LicenseFacade;

  beforeEach(async () => {
    const popupControlServiceMock = {
      switchPopup: jest.fn(),
    };

    const mepAuthenticateFacadeMock = {
      validAuthentication$: of(true),
    };

    const mockLicenseFacade = {
      licenseCheckedOut$: of(true),
    };

    const downloadFilesFacadeMock = {
      downloadsList$: of({ items: [{ name: 'file1' }, { name: 'file2' }], screenType: '' }),
    };

    const routerMock = {
      navigate: jest.fn(),
    };

    const mockEnvironmentService = {
      isNotProduction: jest.fn(),
      isQA: jest.fn()
    };

    await TestBed.configureTestingModule({
      declarations: [GeneralPageHeaderComponent],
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

    fixture = TestBed.createComponent(GeneralPageHeaderComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    downloadFilesFacade = TestBed.inject(Vendorweb3dDownloadFilesFacade);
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
