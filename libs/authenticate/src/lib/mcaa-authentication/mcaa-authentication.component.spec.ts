import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { McaaAuthenticationComponent } from './mcaa-authentication.component';
import { Component, Input, Directive } from '@angular/core';

describe('McaaAuthenticationComponent', () => { 


  @Component({
    // tslint:disable-next-line:component-selector
    selector: 'dx-button',
    template: ''
  })
  class DxButtonStubComponent {
    @Input() disabled: boolean;
    @Input() useSubmitBehavior: boolean;
    
  }

  @Component({
    // tslint:disable-next-line:component-selector
    selector: 'dx-text-box',
    template: ''
  })
  class DxTextBoxStubComponent {
    @Input() value: string;
  }


  @Directive({ selector: '[mepBusy]' })
  class NgBusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ McaaAuthenticationComponent, DxButtonStubComponent, NgBusyStubDirective, DxTextBoxStubComponent ]
    })
    .compileComponents();
  }));


  it('should create', () => {
    const fixture = TestBed.createComponent(McaaAuthenticationComponent)
    fixture.detectChanges();
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('valueChanged', () => {
    it('should set validMcaaTokenFormat to true if authentication code has 32 characters and is only letters', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;
  
      component.authenticationCode = "abcdefghijklmnopqrstuvwxyzabcdef";
      component.validMcaaTokenFormat = false;
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(true);
    });

    it('should set validMcaaTokenFormat to true if authentication code has 32 characters and is only numbers', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;

      component.authenticationCode = "12345678912345678912345678912345";
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(true);
    });

    it('should set validMcaaTokenFormat to true if authentication code has 32 characters and is only numbers', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;

      component.authenticationCode = "12345678912345678912345678912345";
      component.validMcaaTokenFormat = false;
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(true);
    });

    it('should set validMcaaTokenFormat to true if authentication code has 32 characters and is a combination of letters and numbers', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;

      component.authenticationCode = "abcdefghijklmnopqrstuvwxyz123456";
      component.validMcaaTokenFormat = false;
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(true);
    });

    it('should set validMcaaTokenFormat to false if authentication code has less than 32 characters', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;

      component.authenticationCode = "abcdefghijklmnopqrwxy123456";
      component.validMcaaTokenFormat = true;
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(false);
    });

    it('should set validMcaaTokenFormat to false if authentication code has more than 32 characters', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;

      component.authenticationCode = "abcdefghijklmnopqrstuvwxy12345689aaabbb";
      component.validMcaaTokenFormat = true;
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(false);
    });

    it('should set validMcaaTokenFormat to false if authentication code has 32 characters but any special characters', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;

      component.authenticationCode = "abcdefghijklmnopqrstuvwxy&$^%456";
      component.validMcaaTokenFormat = true;
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(false);
    });

  });

  describe('resetWizard', () => {
    it('should set showAuthenticated,showAuthenticationFailed,showAuthenticating to false', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.showAuthenticated = true;
      component.showAuthenticationFailed = true;
      component.showAuthenticating = true

      component.resetWizard();

      expect(component.showAuthenticated).toEqual(false);
      expect(component.showAuthenticating).toEqual(false);
      expect(component.showAuthenticationFailed).toEqual(false);
    });

    it('should set showAuthenticationInput to true', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.showAuthenticationInput = false;
    
      component.resetWizard();

      expect(component.showAuthenticationInput).toEqual(true);
    });

  });
  describe('resetWizard', () => {
    it('should set showAuthenticated,showAuthenticationFailed,showAuthenticating to false', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.showAuthenticated = true;
      component.showAuthenticationFailed = true;
      component.showAuthenticating = true

      component.resetWizard();

      expect(component.showAuthenticated).toEqual(false);
      expect(component.showAuthenticating).toEqual(false);
      expect(component.showAuthenticationFailed).toEqual(false);
    });

    it('should set showAuthenticationInput to true', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.showAuthenticationInput = false;
    
      component.resetWizard();

      expect(component.showAuthenticationInput).toEqual(true);
    });

  });

});
