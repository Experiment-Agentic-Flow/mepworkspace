import { TestBed, async } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Component, Input, Directive } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { EstimatesFacade } from '@hcworkspace/persist';
import { of, empty } from 'rxjs';
import { By } from '@angular/platform-browser';
import { cold, getTestScheduler } from 'jasmine-marbles';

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

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AppComponent, DxPopoverStubComponent, MepActiveUserStubComponent,
        MepParentNavStubComponent, DxTemplateStubDirective, BusyStubDirective],
      providers: [
        { provide: Store, useFactory: () => storeStub },
      ]
    }).compileComponents();
  }));

  it('should create the app', async(() => {

    const fixture = TestBed.createComponent(AppComponent);
    const subject = fixture.debugElement.componentInstance;

    expect(subject).toBeTruthy();
  }));

  it('should display a large busy indicator when the app is busy', async(() => {
    const storeStub = TestBed.get(Store);
    spyOn(storeStub, 'select').and.returnValue(of(true))
    const fixture = TestBed.createComponent(AppComponent);

    const mepBusy = fixture.debugElement
      .queryAll(By.directive(BusyStubDirective))
      .map(e => e.injector.get(BusyStubDirective))[0];

    fixture.detectChanges();

    getTestScheduler().flush();
    expect(mepBusy.mepBusySize).toBe('large')
    expect(mepBusy.mepBusy).toBeTruthy();
  }));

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
