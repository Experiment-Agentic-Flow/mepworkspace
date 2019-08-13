import { async, ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';

import { ParentnavComponent } from './parentnav.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { Routes, Router, UrlTree, NavigationEnd } from '@angular/router';
import { Component } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';

@Component({ template: '' })
class FakeComponent {}

describe('ParentnavComponent', () => {
  let subject: ParentnavComponent;
  let fixture: ComponentFixture<ParentnavComponent>;

  beforeEach(async(() => {

    const routes: Routes = [
      { path: 'takeoff', component: FakeComponent },
      { path: 'estimates', component: FakeComponent },
      { path: 'other', component: FakeComponent }
    ];

    TestBed.configureTestingModule({
      imports:[ 
        RouterTestingModule.withRoutes(routes) 
      ],
      declarations: [ ParentnavComponent, FakeComponent ],
      providers: [
        { provide: Store, useFactory: () => ({ select() {}  }) }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ParentnavComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should not hide back button on takeoff', fakeAsync(() => {
    const router: Router = TestBed.get(Router);

    router.navigate(['/takeoff']).then(() => {
      expect(subject.hideEstimates).toBe(false);
    });
  }));

  fit('should hide back button on estimates', fakeAsync(() => {
    const router: Router = TestBed.get(Router);

    router.navigate(['/estimates']).then(() => {
      expect(subject.hideEstimates).toBe(true);
    });
  }));
});
