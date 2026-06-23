import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { ApiErrorComponent } from './apiError.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ActivatedRoute, convertToParamMap, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Component, signal, provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

@Component({
  template: '',
  standalone: false,
})
class FakeComponent {}

describe('ApierrorComponent', () => {
  let subject: ApiErrorComponent;
  let fixture: ComponentFixture<ApiErrorComponent>;
  let authenticateApi: AuthenticateApi;
  let consoleWarnSpy: jest.SpyInstance;

  const createComponent = async (queryParams: Record<string, string> = {}) => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              errorPageDetailAuth: 'Sign-in could not be completed.',
              errorPageTechnicalDetail: 'Details (HTTP {{status}}): {{errorMessage}}',
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [ApiErrorComponent, FakeComponent],
      providers: [
        { provide: AuthenticateApi, useValue: authenticateApi },
        {
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: of(convertToParamMap(queryParams)),
          },
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ApiErrorComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
  };

  const routes: Routes = [{ path: 'estimates', component: FakeComponent }];

  beforeEach(waitForAsync(() => {
    authenticateApi = MockService(AuthenticateApi, {
      logout: jest.fn(),
      hasIdToken: signal(true),
    });
    spyOnAllFunctions(authenticateApi);
    consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  }));

  beforeEach(waitForAsync(async () => {
    consoleWarnSpy.mockClear();
    await createComponent();
  }));

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should log out on logout', () => {
    const logoutSpy = jest.spyOn(authenticateApi, 'logout');
    subject.logout();
    expect(logoutSpy).toHaveBeenCalled();
  });

  it('should display the logout button when canLogout is true', () => {
    jest.spyOn(authenticateApi, 'hasIdToken').mockImplementation(signal(true));

    fixture.detectChanges();
    
    const button = fixture.debugElement.query(By.css('#errorPageCardButton'));
    expect(button).toBeTruthy();
  });

  it('should not display the logout button when canLogout is false', () => {
    jest.spyOn(authenticateApi, 'hasIdToken').mockImplementation(signal(false));

    fixture.detectChanges();
    
    const button = fixture.debugElement.query(By.css('#errorPageCardButton'));
    expect(button).toBeFalsy();
  });

  it('should display diagnostic details when query params are present', async () => {
    await createComponent({
      source: 'auth',
      status: '400',
      errorMessage: 'invalid_grant',
    });

    expect(consoleWarnSpy).toHaveBeenCalledWith('[ApiError] Login failure', {
      source: 'auth',
      status: '400',
      errorMessage: 'invalid_grant',
    });
    expect(subject.detailTranslationKey()).toBe('errorPageDetailAuth');
    expect(fixture.debugElement.query(By.css('#errorPageDetailText'))).toBeTruthy();
    expect(fixture.debugElement.query(By.css('#errorPageTechnicalDetail'))).toBeTruthy();
  });

  it('should map customer, license, and no-customer sources to detail keys', async () => {
    await createComponent({ source: 'customers' });
    expect(subject.detailTranslationKey()).toBe('errorPageDetailCustomers');

    await createComponent({ source: 'license' });
    expect(subject.detailTranslationKey()).toBe('errorPageDetailLicense');

    await createComponent({ source: 'no-customer' });
    expect(subject.detailTranslationKey()).toBe('errorPageDetailNoCustomer');
  });

  it('should not display diagnostic details when source query param is absent', async () => {
    consoleWarnSpy.mockClear();
    await createComponent();

    expect(subject.detailTranslationKey()).toBeNull();
    expect(fixture.debugElement.query(By.css('#errorPageDetailText'))).toBeFalsy();
    expect(consoleWarnSpy).not.toHaveBeenCalled();
  });

  it('should hide technical details when only source is provided', async () => {
    await createComponent({ source: 'no-customer' });

    expect(subject.showTechnicalDetail()).toBe(false);
    expect(fixture.debugElement.query(By.css('#errorPageTechnicalDetail'))).toBeFalsy();
  });

  it('should return null detail key for unknown source values', async () => {
    await createComponent({ source: 'unknown' });

    expect(subject.detailTranslationKey()).toBeNull();
  });

  it('should show technical details when only status is provided', async () => {
    await createComponent({ source: 'auth', status: '401' });

    expect(subject.showTechnicalDetail()).toBe(true);
    expect(subject.technicalDetailParams()).toEqual({
      status: '401',
      errorMessage: 'n/a',
    });
  });

  it('should show technical details when only errorMessage is provided', async () => {
    await createComponent({ source: 'auth', errorMessage: 'network error' });

    expect(subject.showTechnicalDetail()).toBe(true);
    expect(subject.technicalDetailParams()).toEqual({
      status: 'n/a',
      errorMessage: 'network error',
    });
  });
});
