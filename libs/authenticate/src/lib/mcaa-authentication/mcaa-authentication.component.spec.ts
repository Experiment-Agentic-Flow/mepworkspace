import { Component, Input, Directive } from '@angular/core';
import { async, TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/persist';
import { McaaAuthenticationComponent } from './mcaa-authentication.component';

import { FeatureToggleModule } from 'ngx-feature-toggle';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'dx-button',
  template: ''
})
class DxButtonStubComponent {
  @Input() disabled: boolean;
  @Input() useSubmitBehavior: boolean;
  @Input() routerLink: any;
  
}

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'dx-text-box',
  template: ''
})
class DxTextBoxStubComponent {
  @Input() value: string;
  @Input() maxLength: number;
  focusCalled = false;
  instance = { 
    focus: () => {
      this.focusCalled = true;
     } 
  };
 
  
}


@Directive({ selector: '[mepBusy]' })
class NgBusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
}
describe('McaaAuthenticationComponent', () => { 



  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FeatureToggleModule],
      declarations: [ 
        McaaAuthenticationComponent, 
        DxButtonStubComponent, 
        NgBusyStubDirective, 
        DxTextBoxStubComponent 
      ],
      providers: [       
        {
          provide: LicenseFacade, useValue: {
            featureFlagData$: of({ TruEst_MCAA_Labor: true })
          }
        }
      ]
    })
    .compileComponents();
  }));


  it('should create', () => {
    const fixture = TestBed.createComponent(McaaAuthenticationComponent)
    const component = fixture.componentInstance;
    spyOn(component,'ngAfterViewInit').and.returnValue();
    fixture.detectChanges();
    
    expect(component).toBeTruthy();
  });

  describe('valueChanged', () => {
    it('should set validMcaaTokenFormat to true if authentication code has 32 characters and is only letters', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();
  
      component.authenticationCode = "abcdefghijklmnopqrstuvwxyzabcdef";
      component.validMcaaTokenFormat = false;
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(true);
    });

    it('should set validMcaaTokenFormat to true if authentication code has 32 characters and is only numbers', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      component.authenticationCode = "12345678912345678912345678912345";
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(true);
    });

    it('should set validMcaaTokenFormat to true if authentication code has 32 characters and is only numbers', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      component.authenticationCode = "12345678912345678912345678912345";
      component.validMcaaTokenFormat = false;
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(true);
    });

    it('should set validMcaaTokenFormat to true if authentication code has 32 characters and is a combination of letters and numbers', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      component.authenticationCode = "abcdefghijklmnopqrstuvwxyz123456";
      component.validMcaaTokenFormat = false;
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(true);
    });

    it('should set validMcaaTokenFormat to false if authentication code has less than 32 characters', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      component.authenticationCode = "abcdefghijklmnopqrwxy123456";
      component.validMcaaTokenFormat = true;
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(false);
    });

    it('should set validMcaaTokenFormat to false if authentication code has more than 32 characters', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      component.authenticationCode = "abcdefghijklmnopqrstuvwxy12345689aaabbb";
      component.validMcaaTokenFormat = true;
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(false);
    });

    it('should set validMcaaTokenFormat to false if authentication code has 32 characters but any special characters', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      component.authenticationCode = "abcdefghijklmnopqrstuvwxy&$^%456";
      component.validMcaaTokenFormat = true;
      component.valueChanged({});

      expect(component.validMcaaTokenFormat).toEqual(false);
    });

  });

  describe('resetWizard', () => {
    it('should set showAuthenticated,showAuthenticationFailed,showAuthenticating to false', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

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
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      component.showAuthenticationInput = false;
      component.resetWizard();

      expect(component.showAuthenticationInput).toEqual(true);
    });

  });
  describe('resetWizard', () => {
    it('should set showAuthenticated,showAuthenticationFailed,showAuthenticating to false', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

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
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      component.showAuthenticationInput = false;
      component.resetWizard();

      expect(component.showAuthenticationInput).toEqual(true);
    });

  });

  describe('onCompletedSuccessfully', () => {
    it('should call resetWizard', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      const resetWizardSpy = spyOn(component, 'resetWizard');
      component.onCompletedSuccesfully();

      expect(resetWizardSpy).toHaveBeenCalled(); 
    });

    it('should emit event completedSuccessfully', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      const completedSuccessfullySpy = spyOn(component.completedSuccessfully, 'emit');
      component.onCompletedSuccesfully();

      expect(completedSuccessfullySpy).toHaveBeenCalled();
    });

  });

  describe('onContinueWithout', () => {
    it('should call resetWizard', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      const resetWizardSpy = spyOn(component, 'resetWizard');
      component.onContinueWithout();

      expect(resetWizardSpy).toHaveBeenCalled(); 
    });

    it('should emit event failedAuthorisation', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      const failedAuthorisationSpy = spyOn(component.failedAuthorisation, 'emit');
      component.onContinueWithout();

      expect(failedAuthorisationSpy).toHaveBeenCalled();
    });

  });

  describe('onCancel', () => {
    it('should call resetWizard', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      const resetWizardSpy = spyOn(component, 'resetWizard');
      component.onContinueWithout();
 
      expect(resetWizardSpy).toHaveBeenCalled(); 
    });

    it('should emit event cancelled', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      const cancelledSpy = spyOn(component.cancelled, 'emit');
      component.onCancel();

      expect(cancelledSpy).toHaveBeenCalled();
    });

  });

  describe('onSave', () => {
    it('should set showAuthenticating to true', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();
     
      component.showAuthenticating = false
      component.onSave();
      
      expect(component.showAuthenticating).toEqual(true);
    });

    it('should set showAuthenticationInput to false', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();
      
      component.showAuthenticationInput = true;
      component.onSave();

      expect(component.showAuthenticationInput).toEqual(false);
    });

  });

  describe('onTryAgain', () => {
    it('should call resetWizard', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      const resetWizardSpy = spyOn(component, 'resetWizard');
      component.onTryAgain();

      expect(resetWizardSpy).toHaveBeenCalled(); 
    });

  });

  describe('afterViewInit', () => {
    it('should call focus on the authenticationCodeTextBox',async () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;      
      
      fixture.detectChanges();
      await fixture.whenStable();
      const authenticationCodeTextBox = fixture.debugElement.query(By.css('#authenticationCodeTextBox'));
    
      expect(authenticationCodeTextBox.componentInstance.focusCalled).toEqual(true);
    
    });

  });

  
});
