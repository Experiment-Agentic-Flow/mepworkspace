import { TestBed, async } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Component, Input, Directive } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { of, empty, ReplaySubject, BehaviorSubject } from 'rxjs';
import { By } from '@angular/platform-browser';
import { getTestScheduler, hot, cold } from 'jasmine-marbles';
import { Router, NavigationStart, NavigationEnd } from '@angular/router';
import * as operators from 'rxjs/operators';

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-popover', template: '' })
class DxPopoverStubComponent {
  @Input() visible;
  @Input() closeOnOutsideClick;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'mep-active-user', template: '' })
class MepActiveUserStubComponent { }

// tslint:disable-next-line:component-selector
@Component({ selector: 'mep-parentnav', template: '' })
class MepParentNavStubComponent {
  @Input() menuData;
}

// tslint:disable-next-line:directive-selector
@Directive({ selector: '[dxTemplateOf]' })
class DxTemplateStubDirective {
  @Input() dxTemplateOf;
}

@Directive({ selector: '[mepBusy]' })
class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
}

describe('AppComponent', () => {
  beforeEach(async(() => {

    const storeStub = {
      select() { return empty(); }
    }

    const routerStub = {
      get events() { return empty(); }
    }

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AppComponent, DxPopoverStubComponent, MepActiveUserStubComponent,
        MepParentNavStubComponent, DxTemplateStubDirective, BusyStubDirective],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: Router, useFactory: () => routerStub },
      ]
    }).compileComponents();
  }));

  it('should create the app', async(() => {

    const fixture = TestBed.createComponent(AppComponent);
    const subject = fixture.debugElement.componentInstance;

    expect(subject).toBeTruthy();
  }));

  it('should toggle a busy indicator when app navigation is taking longer than the specified duration', (done) => {

    const router = TestBed.get(Router);
    const navigationSubject = new BehaviorSubject(new NavigationStart(1, ''));
    spyOnProperty(router, 'events').and.returnValue(navigationSubject.asObservable());
    
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    
    const busyValues = [];
    fixture.componentInstance.showBusy$.subscribe((isBusy) => {
      busyValues.push(isBusy)
    });

    setTimeout(()=> {
      navigationSubject.next(new NavigationEnd(1, '', ''))
    }, 260); // complete the route after 260ms which will cause busy to emit true initially and then false after navigation end.

    setTimeout(()=> {
      expect(busyValues[0]).toBeTruthy();
      expect(busyValues[1]).toBe(false);
      done();
    }, 300);
  });

  it('should NOT display a busy indicator if app navigation completes within the specified duration', (done) => {
    const router = TestBed.get(Router);
    const navigationSubject = new BehaviorSubject(new NavigationStart(1, ''));
    spyOnProperty(router, 'events').and.returnValue(navigationSubject.asObservable());
    
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    
    const busyValues = [];
    fixture.componentInstance.showBusy$.subscribe((isBusy) => {
      busyValues.push(isBusy)
    });

    setTimeout(()=> {
      navigationSubject.next(new NavigationEnd(1, '', ''))
    }, 200); // complete the route after 200ms which will cause busy to only emit false.
    
    setTimeout(()=> {
      expect(busyValues[0]).toBe(false);
      done();
    }, 250);
  });

  it('main content div should have margin-top: 50px when menu is hidden', () => {
    const fixture = TestBed.createComponent(AppComponent);

    const subject: AppComponent = fixture.debugElement.componentInstance;
    subject.hideMenu = true;
    fixture.detectChanges();

    const mainContent = fixture.debugElement.query(By.css('#main-content'));

    expect(mainContent.styles['margin-top']).toBe('50px');
  });

  it('main content div should have margin-top: 100px when menu is visable', () => {
    const fixture = TestBed.createComponent(AppComponent);

    const subject: AppComponent = fixture.debugElement.componentInstance;
    subject.hideMenu = false;
    fixture.detectChanges();

    const mainContent = fixture.debugElement.query(By.css('#main-content'));

    expect(mainContent.styles['margin-top']).toBe('100px');
  });
});
