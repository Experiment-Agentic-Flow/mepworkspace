// THESE TESTS ARE COMPLETELY BROKEN

// import { TestBed, async } from '@angular/core/testing';
// import { AppComponent } from './app.component';
// import { Component, Input, Directive } from '@angular/core';
// import { RouterTestingModule } from '@angular/router/testing';
// import { Store, StoreModule } from '@ngrx/store';
// import { of, empty, ReplaySubject, BehaviorSubject, pipe, Subject } from 'rxjs';
// import { By } from '@angular/platform-browser';
// import { getTestScheduler, hot, cold } from 'jasmine-marbles';
// import { Router, NavigationStart, NavigationEnd } from '@angular/router';
// import * as operators from 'rxjs/operators';
// import { TestScheduler } from 'rxjs/testing';
// import { LoggerModule } from '@hcworkspace/logger';
// import { EffectsModule } from '@ngrx/effects';
// import { OrchestrationEffects } from './+state/orchestration.effects';
// import { PersistConfigService } from '@hcworkspace/persist';
// import { HttpClientTestingModule } from '@angular/common/http/testing';
// import { DataPersistence } from '@nrwl/nx';
// import { LoggerConfigService } from '@hcworkspace/logger';

// // tslint:disable-next-line:component-selector
// @Component({ selector: 'dx-popover', template: '' })
// class DxPopoverStubComponent {
//   @Input() visible;
//   @Input() closeOnOutsideClick;
// }

// // tslint:disable-next-line:component-selector
// @Component({ selector: 'mep-active-user', template: '' })
// class MepActiveUserStubComponent { }

// // tslint:disable-next-line:component-selector
// @Component({ selector: 'mep-parentnav', template: '' })
// class MepParentNavStubComponent {
//   @Input() menuData;
// }

// // tslint:disable-next-line:directive-selector
// @Directive({ selector: '[dxTemplateOf]' })
// class DxTemplateStubDirective {
//   @Input() dxTemplateOf;
// }

// @Directive({ selector: '[mepBusy]' })
// class BusyStubDirective {
//   @Input() mepBusy;
//   @Input() mepBusySize;
// }

// describe('AppComponent', () => {
//   beforeEach(async(() => {
//     let subject = new Subject();
//     let events = subject.asObservable();
//     const routerStub = {
//        events : events
//     }

//     TestBed.configureTestingModule({
//       imports: [HttpClientTestingModule, RouterTestingModule, LoggerModule, StoreModule.forRoot({}), EffectsModule.forRoot([OrchestrationEffects])],
//       declarations: [AppComponent, DxPopoverStubComponent, MepActiveUserStubComponent,
//         MepParentNavStubComponent, DxTemplateStubDirective, BusyStubDirective],
//       providers: [
//         DataPersistence,
//         { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => of() }) },
//         { provide: Router, useFactory: () => routerStub },
//         { provide: PersistConfigService, useValue: {}},
//         { provide: LoggerConfigService, useValue: {}}
//       ]
//     }).compileComponents();
//   }));

//   it('should create the app', async(() => {

//     const fixture = TestBed.createComponent(AppComponent);
//     const subject = fixture.debugElement.componentInstance;

//     expect(subject).toBeTruthy();
//   }));

//   it('should toggle a busy indicator when app navigation is taking longer than the specified duration', () => {

//     const router = TestBed.get(Router);

//     const scheduler = new TestScheduler((actual, expected) => {
//       expect(actual).toEqual(expected);
//     });

//     // tslint:disable-next-line:no-shadowed-variable
//     scheduler.run(({ hot, expectObservable }) => {

//       // emit navigation start, wait 300ms and then emit navigation end.
//       spyOnProperty(router, 'events').and.returnValue(hot('a 300ms b', { a: new NavigationStart(1, ''), b: new NavigationEnd(1, '', '') }));

//       const fixture = TestBed.createComponent(AppComponent);
//       fixture.detectChanges();

//       expectObservable(fixture.componentInstance.showBusy$).toBe('250ms a 50ms b', { a: true, b: false })
//     });
//   });

//   it('should NOT display a busy indicator if app navigation completes within the specified duration', () => {
//     const router = TestBed.get(Router);

//     const scheduler = new TestScheduler((actual, expected) => {
//       expect(actual).toEqual(expected);
//     });
//     // tslint:disable-next-line:no-shadowed-variable
//     scheduler.run(({ hot, expectObservable }) => {

//       // emit navigation start, wait 100ms and then emit navigation end.
//       spyOnProperty(router, 'events').and.returnValue(hot('a 100ms b', { a: new NavigationStart(1, ''), b: new NavigationEnd(1, '', '') }));

//       const fixture = TestBed.createComponent(AppComponent);
//       fixture.componentInstance.ngOnInit();

//       expectObservable(fixture.componentInstance.showBusy$).toBe('- 100ms (a)', { a: false})
//     });

//   });

//   it('main content div should have margin-top: 50px when menu is hidden', () => {
//     const fixture = TestBed.createComponent(AppComponent);

//     const subject: AppComponent = fixture.debugElement.componentInstance;
//     subject.hideMenu = true;
//     fixture.detectChanges();

//     const mainContent = fixture.debugElement.query(By.css('#main-content'));

//     expect(mainContent.styles['margin-top']).toBe('50px');
//   });

//   it('main content div should have margin-top: 100px when menu is visable', () => {
//     const fixture = TestBed.createComponent(AppComponent);

//     const subject: AppComponent = fixture.debugElement.componentInstance;
//     subject.hideMenu = false;
//     fixture.detectChanges();

//     const mainContent = fixture.debugElement.query(By.css('#main-content'));

//     expect(mainContent.styles['margin-top']).toBe('100px');
//   });
// });
