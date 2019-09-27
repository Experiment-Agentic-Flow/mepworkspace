import { async, TestBed } from '@angular/core/testing';
import { Component, Input, Directive } from '@angular/core';
import { Store } from '@ngrx/store';
import { LicenseFacade, AuthFacade } from '@hcworkspace/persist';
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
    const store: Store<any> = <any>{
      select: () => { }
    };

    const authFacadeStub = {
      mcaaAuthDetails$: of({}),
      authenticateMcaaToken: function() {}
    };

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
        },
        { provide: Store, useFactory: () => store },
        { provide: AuthFacade, useFactory: () => authFacadeStub }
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

  describe('resetWizard', () => {
    it('should set wizardState to Initial on reset', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      component.wizardState = 'Authenticating';
      component.resetWizard();
      expect(component.wizardState).toEqual('Initial');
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
    it('should trim whitespace on authenticationCode', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();
      component.authenticationCode = "     SPACE SPACE      "
      component.onSave();
      expect(component.authenticationCode).toEqual('SPACE SPACE');
    });
    
    it('should set wizardState to Authenticating on save', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      spyOn(component,'ngAfterViewInit').and.returnValue();
      fixture.detectChanges();

      component.onSave();
      expect(component.wizardState).toEqual('Authenticating');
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

  describe('onValueChanged', () => {
    it('should set the save button to disabled true if the authenticaion code is blank',async () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;      

      component.authenticationCode = "";
      component.disableSaveButton = false;

      component.onValueChanged("");
            
      expect(component.disableSaveButton).toEqual(true);
    
    });

    it('should set the save button to disabled true if the authenticaion code is just spaces',async () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;      

      component.authenticationCode = "                 ";
      component.disableSaveButton = false;

      component.onValueChanged("");
            
      expect(component.disableSaveButton).toEqual(true);
    
    });

    it('should set the save button to disabled false if the authenticaion code contains any characters',async () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;      

      component.authenticationCode = " te st  ";
      component.disableSaveButton = true;

      component.onValueChanged("");
            
      expect(component.disableSaveButton).toEqual(false);
    
    });
  });
});