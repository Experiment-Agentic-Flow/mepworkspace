import { TestBed, async } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Component, Input, Directive } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { EstimatesFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';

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

describe('AppComponent', () => {
  beforeEach(async(() => {
    
    const storeStub = {}
    const estimatesFacadeStub = { get selectedEstimates$() { return; } };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AppComponent, DxPopoverStubComponent, MepActiveUserStubComponent, MepParentNavStubComponent, DxTemplateStubDirective],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub }]
    }).compileComponents();
  }));

  it('should create the app', async(() => {
    const facadeStub = TestBed.get(EstimatesFacade);
    spyOnProperty(facadeStub, 'selectedEstimates$').and.returnValue(of(undefined));
    
    const fixture = TestBed.createComponent(AppComponent);
    const subject = fixture.debugElement.componentInstance;
    
    expect(subject).toBeTruthy();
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
