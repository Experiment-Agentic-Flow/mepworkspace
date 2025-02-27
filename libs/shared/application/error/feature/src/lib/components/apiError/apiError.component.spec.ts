import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { ApiErrorComponent } from './apiError.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { Routes } from '@angular/router';
import { Component } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  template: '',
  standalone: false
})
class FakeComponent {}

describe('ApierrorComponent', () => {
  let subject: ApiErrorComponent;
  let fixture: ComponentFixture<ApiErrorComponent>;

  beforeEach(waitForAsync(() => {
    const routes: Routes = [{ path: 'estimates', component: FakeComponent }];

    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes(routes), TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      declarations: [ApiErrorComponent, FakeComponent],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => {} }) },
        { provide: MepAuthenticateFacade, useFactory: () => ({ logout: () => {} }) },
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
    const auth = TestBed.inject(MepAuthenticateFacade);
    const spy = jest.spyOn(auth, 'logout');

    subject.logout();
    expect(spy).toHaveBeenCalled();
  });
});
