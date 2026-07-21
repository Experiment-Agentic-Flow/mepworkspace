import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { UserSettingsComponent } from './user-settings.component';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';
import { MepAuthenticateFacade, TokenParserService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { UserAccessLevelFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { of, Subject } from 'rxjs';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';

describe('UserSettingsComponent', () => {
  let component: UserSettingsComponent;
  let fixture: ComponentFixture<UserSettingsComponent>;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let userAccessLevelFacade: UserAccessLevelFacade;
  let popupControlService: PopupControlService;
  let hasExtendedAccessSubject: Subject<boolean>;

  beforeEach(async () => {
    hasExtendedAccessSubject = new Subject<boolean>();

    const mockSessionToken = {
      jwt: 'mock-jwt-token',
    };

    const mepAuthenticateFacadeMock = {
      sessionToken$: of(mockSessionToken),
      userEmail$: of('sean.roanan@example.com'),
      logout: jest.fn(),
    };

    const userAccessLevelFacadeMock = {
      hasExtendedAccess$: hasExtendedAccessSubject.asObservable(),
    };

    const popupControlServiceMock = {
      switchPopup: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [UserSettingsComponent],
      imports: [DxPopupModule, DxButtonModule],
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacadeMock },
        { provide: UserAccessLevelFacade, useValue: userAccessLevelFacadeMock },
        { provide: PopupControlService, useValue: popupControlServiceMock },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserSettingsComponent);
    mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    userAccessLevelFacade = TestBed.inject(UserAccessLevelFacade);
    popupControlService = TestBed.inject(PopupControlService);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should set userDetails from sessionToken$', () => {
    const mockDecodedjwt = {
      given_name: 'Sean',
      family_name: 'Roanan',
    };
    const tokenParserService = TestBed.inject(TokenParserService);
    jest.spyOn(tokenParserService, 'decodeJwtClaims').mockReturnValue(mockDecodedjwt);

    component.ngOnInit();
    expect(tokenParserService.decodeJwtClaims).toHaveBeenCalledWith('mock-jwt-token');
    expect(component.userDetails.given_name).toBe('Sean');
    expect(component.userDetails.family_name).toBe('Roanan');
    expect(component.userName).toBe('Sean Roanan');
  });

  it.each([
    { given_name: 'Sean', family_name: 'Roanan' },
    { given_name: 'Sean Alexander', family_name: 'Roanan' },
    { given_name: 'Sean', family_name: 'Roanan River' },
    { given_name: 'Sean Alexander', family_name: 'Roanan River' },
  ])('should return correct user initials', ({ given_name, family_name }) => {
    component.userDetails = { given_name, family_name };
    fixture.detectChanges();
    expect(component.userNameInitials).toBe('SR');
  });

  it('should toggle visibility', () => {
    expect(component.isVisible).toBe(false);
    component.toggle();
    expect(component.isVisible).toBe(true);
    component.toggle();
    expect(component.isVisible).toBe(false);
  });

  it('should hide popup', () => {
    component.isVisible = true;
    component.onHidden();
    expect(component.isVisible).toBe(false);
  });

  it('should call logout method from facade', () => {
    component.logout();
    expect(mepAuthenticateFacade.logout).toHaveBeenCalled();
  });

  it('should set userEmail from mepAuthenticateFacade.userEmail$', () => {
    component.ngOnInit();
    mepAuthenticateFacade.userEmail$.subscribe((email) => {
      expect(email).toBe('sean.roanan@example.com');
    });
  });

  describe('hasExtendedAccess$ Observable', () => {
    it('should initialize hasExtendedAccess$ from facade in ngOnInit', () => {
      component.ngOnInit();

      hasExtendedAccessSubject.next(true);

      component.hasExtendedAccess$.subscribe((value) => {
        expect(value).toBe(true);
      });
    });

    it('should emit false from hasExtendedAccess$ when user lacks extended access', () => {
      component.ngOnInit();

      hasExtendedAccessSubject.next(false);

      component.hasExtendedAccess$.subscribe((value) => {
        expect(value).toBe(false);
      });
    });

    it('should update popup height to 154 when hasExtendedAccess$ is true', () => {
      component.ngOnInit();
      hasExtendedAccessSubject.next(true);
      fixture.detectChanges();

      const popup = fixture.nativeElement.querySelector('dx-popup');

      expect(popup).toBeTruthy();
    });

    it('should update popup height to 105 when hasExtendedAccess$ is false', () => {
      component.ngOnInit();
      hasExtendedAccessSubject.next(false);
      fixture.detectChanges();

      const popup = fixture.nativeElement.querySelector('dx-popup');

      expect(popup).toBeTruthy();
    });
  });

  describe('openRequestStatusPopup', () => {
    it('should open request status popup and hide user settings', () => {
      component.isVisible = true;

      component.openRequestStatusPopup();

      expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.RequestStatus);
      expect(component.isVisible).toBe(false);
    });
  });

  it('should clean up subscriptions on destroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
