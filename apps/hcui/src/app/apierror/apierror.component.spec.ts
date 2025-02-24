import { Component } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { ApierrorComponent } from './apierror.component';

@Component({
  template: '',
  standalone: false
})
class FakeComponent {}

describe('ApierrorComponent', () => {
  let subject: ApierrorComponent;
  let fixture: ComponentFixture<ApierrorComponent>;

  beforeEach(() => {
      const routes: Routes = [{ path: 'estimates', component: FakeComponent }];

      TestBed.configureTestingModule({
        imports: [RouterTestingModule.withRoutes(routes),
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
        ],
        declarations: [ApierrorComponent, FakeComponent],
        providers: [
          { provide: Store, useFactory: () => ({ select: () => {} }) },
          { provide: MepAuthenticateFacade, useFactory: () => ({ logout: () => {} }) },
          ],
      }).compileComponents();
    });


  beforeEach(() => {
    fixture = TestBed.createComponent(ApierrorComponent);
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
