import { async, ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';

import { ApierrorComponent } from './apierror.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { Routes, Router } from '@angular/router';
import { Component } from '@angular/core';
import { AuthFacade } from '@hcworkspace/persist';

@Component({ template: '' })
class FakeComponent {}

describe('ApierrorComponent', () => {
  let subject: ApierrorComponent;
  let fixture: ComponentFixture<ApierrorComponent>;

  beforeEach(async(() => {
    const routes: Routes = [
      { path: 'estimates', component: FakeComponent }
    ];

    TestBed.configureTestingModule({
      imports:[ 
        RouterTestingModule.withRoutes(routes),
        TranslocoTestingModule 
      ],
      declarations: [ ApierrorComponent, FakeComponent ],
      providers: [
        { provide: Store, useFactory: () => ({ select() {}  }) },
        { provide: AuthFacade, useFactory: () => ({ logout() {} }) },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ApierrorComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should log out on logout', () => {
    const auth = TestBed.inject(AuthFacade);
    const spy = spyOn(auth, 'logout');

    subject.logout();
    expect(spy).toHaveBeenCalled();
  });

  
});
