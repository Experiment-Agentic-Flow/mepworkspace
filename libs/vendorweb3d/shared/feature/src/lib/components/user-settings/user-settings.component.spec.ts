import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserSettingsComponent } from './user-settings.component';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';
import { MepAuthenticateFacade, TokenParserService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';

describe('UserSettingsComponent', () => {
  let component: UserSettingsComponent;
  let fixture: ComponentFixture<UserSettingsComponent>;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let licenseFacade: LicenseFacade;

  beforeEach(async () => {
    const mockSessionToken = {
      jwt: 'mock-jwt-token',
    };

    const mepAuthenticateFacadeMock = {
      sessionToken$: of(mockSessionToken),
      userEmail$: of('sean.roanan@example.com'),
      validAuthentication$: of(true),
      logout: jest.fn(),
    };

    const licenseFacadeMock = {
      licenseCheckedOut$: of(true),
    };

    await TestBed.configureTestingModule({
      declarations: [UserSettingsComponent],
      imports: [DxPopupModule, DxButtonModule],
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacadeMock },
        { provide: LicenseFacade, useValue: licenseFacadeMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserSettingsComponent);
    mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    licenseFacade = TestBed.inject(LicenseFacade);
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

  it.each([
    {email: 'short@gmail.com', maxLength: 30, expected: 'short@gmail.com'},
    {email: 'audentes_fortuna_iuvat@gmail.com', maxLength: 30, expected: 'audentes_fortuna_iuvat@gmail.c...'},
    {email: 'exactlythirtycharacters@tr.com', maxLength: 30, expected: 'exactlythirtycharacters@tr.com'},
    {email: 'exactlythirty1characterss@t.com', maxLength: 30, expected: 'exactlythirty1characterss@t.co...'}
  ])('should display correct email format', ({email, maxLength, expected}) => {
    component.maxEmailCharacterLength = maxLength;
    component.userEmail=email;
    expect(component.displayEmail).toBe(expected);
  });

  it.each([
    { validAuthentication: true, licenseCheckedOut: true, expected: true },
    { validAuthentication: true, licenseCheckedOut: false, expected: false },
    { validAuthentication: false, licenseCheckedOut: true, expected: false },
    { validAuthentication: false, licenseCheckedOut: false, expected: false },
  ])(
    'should set hasExtendedAccess to $expected when validAuthentication=$validAuthentication and licenseCheckedOut=$licenseCheckedOut',
    ({ validAuthentication, licenseCheckedOut, expected }) => {
      mepAuthenticateFacade.validAuthentication$ = of(validAuthentication);
      licenseFacade.licenseCheckedOut$ = of(licenseCheckedOut);
      component.ngOnInit();

      expect(component.hasExtendedAccess).toBe(expected);
    }
  );
});
