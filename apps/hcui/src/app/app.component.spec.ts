
import { TestBed, async } from '@angular/core/testing';
import { AppComponent } from './app.component';

import { Component, Input, Directive } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { EstimatesFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';

@Component({ selector: 'dx-popover', template: '' })
class DxPopoverStub {
  @Input() visible;
  @Input() closeOnOutsideClick;
}

@Component({ selector: 'mep-active-user', template: '' })
class MepActiveUserStub { }

@Component({ selector: 'mep-parentnav', template: '' })
class MepParentNavStub {
  @Input() menuData;
}

@Directive({ selector: '[dxTemplateOf]' })
class DxTemplateStub {
  @Input() dxTemplateOf;
}

describe('AppComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AppComponent, DxPopoverStub, MepActiveUserStub, MepParentNavStub, DxTemplateStub],
      providers: [
        { provide: Store, useFactory: () => {} },
        { provide: EstimatesFacade, useFactory: () => ({ get selectedEstimates$() { return of(undefined); } }) }]
    }).compileComponents();
  }));

  it('should create the app', async(() => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app).toBeTruthy();
  }));

  it('should display the current estimate name in the header if set', () => {
    const estimatesFacade = TestBed.get(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'selectedEstimates$').and.returnValue(of({ name: 'My selected estimate.' }));

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const selectedEstimate: HTMLSpanElement = fixture.nativeElement.querySelector("[data-test='selected-estimate']");
    expect(selectedEstimate.innerText.trim()).toBe('My selected estimate.');
  });

  it('should not display anything if current estimate is null', () => {
    const estimatesFacade = TestBed.get(EstimatesFacade);

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const selectedEstimate: HTMLSpanElement = fixture.nativeElement.querySelector("[data-test='selected-estimate']");
    expect(selectedEstimate.innerText.trim()).toBe('');
  });
});
