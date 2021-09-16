import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { waitForAsync, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Location } from '@angular/common';
import { ParentnavComponent } from './parentnav.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { Routes, Router } from '@angular/router';
import { Component } from '@angular/core';

@Component({ template: '' })
class FakeComponent {}

describe('ParentnavComponent', () => {
  let subject: ParentnavComponent;
  let fixture: ComponentFixture<ParentnavComponent>;

  beforeEach(waitForAsync(() => {

    const routes: Routes = [
      { path: 'takeoff', component: FakeComponent },
      { path: 'estimates', component: FakeComponent },
      { path: 'other', component: FakeComponent }
    ];

    TestBed.configureTestingModule({
      imports:[
        RouterTestingModule.withRoutes(routes) ,
        TranslocoTestingModule
      ],
      declarations: [ ParentnavComponent, FakeComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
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
    const router: Router = TestBed.inject(Router);

    router.navigate(['/takeoff']).then(() => {
      expect(subject.hideEstimates).toBe(false);
    });
    tick();
  }));

  it('should hide back button on estimates', fakeAsync(() => {
    const router: Router = TestBed.inject(Router);

    router.navigate(['/estimates']).then(() => {
      expect(subject.hideEstimates).toBe(true);
    });
    tick();
  }));

  it('should emit router.url on ngOnInit', fakeAsync(() => {
    const routeSpy = spyOn(subject.currentRouteChanged, "emit");
    const router: Router = TestBed.inject(Router);

    router.navigate(['/estimates']);

    tick();

    subject.ngOnInit();

    expect(routeSpy).toHaveBeenCalledWith(router.url);
  }));

  it('should go back', () => {
    const location = TestBed.inject(Location);
    const backSpy = spyOn(location, 'back');

    subject.goBack();
    expect(backSpy).toHaveBeenCalled();
  });
});
