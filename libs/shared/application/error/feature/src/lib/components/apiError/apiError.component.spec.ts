import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { ApiErrorComponent } from './apiError.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { Routes } from '@angular/router';
import { Component, signal, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { By } from '@angular/platform-browser';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MockService } from 'ng-mocks';

@Component({
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class FakeComponent {}

describe('ApierrorComponent', () => {
  let subject: ApiErrorComponent;
  let fixture: ComponentFixture<ApiErrorComponent>;
  let authenticateApi: AuthenticateApi;

  beforeEach(waitForAsync(() => {
    const routes: Routes = [{ path: 'estimates', component: FakeComponent }];
    authenticateApi = MockService(AuthenticateApi, {
      logout: jest.fn(),
      hasIdToken: signal(true),
    });
    spyOnAllFunctions(authenticateApi);

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [ApiErrorComponent, FakeComponent],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => {} }) },
        { provide: AuthenticateApi, useValue: authenticateApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ApiErrorComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
  });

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
});
