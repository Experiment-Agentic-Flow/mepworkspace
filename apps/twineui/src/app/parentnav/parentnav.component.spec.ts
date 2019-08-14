// import { async, ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';

// import { ParentnavComponent } from './parentnav.component';
// import { RouterTestingModule } from '@angular/router/testing';
// import { Store } from '@ngrx/store';
// import { Routes, Router } from '@angular/router';
// import { Component } from '@angular/core';
// import { AuthFacade } from '@hcworkspace/persist';

// @Component({ template: '' })
// class FakeComponent {}

// describe('ParentnavComponent', () => {
//   let subject: ParentnavComponent;
//   let fixture: ComponentFixture<ParentnavComponent>;

//   beforeEach(async(() => {
//     const routes: Routes = [
//       { path: 'takeoff', component: FakeComponent },
//       { path: 'estimates', component: FakeComponent },
//       { path: 'other', component: FakeComponent }
//     ];

//     TestBed.configureTestingModule({
//       imports:[ RouterTestingModule.withRoutes(routes) ],
//       declarations: [ ParentnavComponent, FakeComponent ],
//       providers: [
//         { provide: Store, useFactory: () => ({ select() {}  }) },
//         { provide: AuthFacade, useFactory: () => ({ }) },
//       ]
//     })
//     .compileComponents();
//   }));

//   beforeEach(() => {
//     fixture = TestBed.createComponent(ParentnavComponent);
//     subject = fixture.componentInstance;
//     fixture.detectChanges();
//   });

//   it('should create', () => {
//     expect(subject).toBeTruthy();
//   });

//   it('should hide menu on takeoff', fakeAsync(() => {
//     const router: Router = TestBed.get(Router);

//     router.navigate(['/takeoff']).then(() => {
//       expect(subject.hideMenu).toBe(true);
//     });
//   }));

//   it('should hide menu on estimates', fakeAsync(() => {
//     const router: Router = TestBed.get(Router);

//     router.navigate(['/estimates']).then(() => {
//       expect(subject.hideMenu).toBe(true);
//     });
//   }));

//   it('should NOT hide menu on other', fakeAsync(() => {
//     const router: Router = TestBed.get(Router);

//     router.navigate(['/other']).then(() => {
//       expect(subject.hideMenu).toBe(false);
//     });
//   }));
// });
