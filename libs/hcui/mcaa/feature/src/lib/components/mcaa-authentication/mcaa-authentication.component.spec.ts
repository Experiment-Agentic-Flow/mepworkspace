import { waitForAsync, TestBed, waitForAsync } from '@angular/core/testing';
import { Component, Input, Directive } from '@angular/core';
import { Store } from '@ngrx/store';
import { McaaAuthenticationComponent } from './mcaa-authentication.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { StateService } from '../../application-services/state.service';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';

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

  beforeEach(waitForAsync(() => {
    const store: Store<any> = <any>{
      select: () => { }
    };

    const stateServiceStub: StateService = <any>{
      featureFlagData$: of({ TruEst_MCAA_Labor: true }),
      featureProjects$: EMPTY
    };

    const mcaaFacadeStub = {
      mcaaAuthDetails$: of({}),
      authenticateMcaaToken: function () { }
    };

    const router: Router = <any>{ navigate() { }, getCurrentNavigation() { } };

    TestBed.configureTestingModule({
      imports: [FeatureToggleModule],
      declarations: [
        McaaAuthenticationComponent,
        DxButtonStubComponent,
        NgBusyStubDirective,
        DxTextBoxStubComponent
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: Store, useFactory: () => store },
        { provide: McaaFacade, useFactory: () => mcaaFacadeStub },
        { provide: Router, useFactory: () => router },
      ]
    })
      .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(McaaAuthenticationComponent)
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('resetWizard', () => {
    it('should set wizardState to Initial on reset', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.wizardState = 'Authenticating';
      component.resetWizard();
      expect(component.wizardState).toEqual('Initial');
    });
  });

  describe('onSave', () => {
    it('should trim whitespace on authenticationCode', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.authenticationCode = "     SPACE SPACE      "
      component.onSave();
      expect(component.authenticationCode).toEqual('SPACE SPACE');
    });

    it('should set wizardState to Authenticating on save', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onSave();
      fixture.detectChanges();

      const mcaaAuthenticatingTitle = fixture.debugElement.query(By.css('#mcaaAuthenticatingTitle')).nativeElement as HTMLDivElement;
      const authenticatingSpinner = fixture.debugElement.query(By.css('#authenticatingSpinner'));
      expect(component.wizardState).toEqual('Authenticating');
      expect(mcaaAuthenticatingTitle.innerText).toEqual('Authenticating...');
      expect(authenticatingSpinner).not.toBeNull();
    });
  });

  describe('onTryAgain', () => {
    it('should call resetWizard', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const resetWizardSpy = spyOn(component, 'resetWizard');
      component.onTryAgain();

      expect(resetWizardSpy).toHaveBeenCalled();
    });
  });

  describe('afterViewInit', () => {
    it('should call focus on the authenticationCodeTextBox', async () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;

      fixture.detectChanges();
      await fixture.whenStable();
      const authenticationCodeTextBox = fixture.debugElement.query(By.css('#authenticationCodeTextBox'));

      expect(authenticationCodeTextBox.componentInstance.focusCalled).toEqual(true);

    });
  });

  describe('onValueChanged', () => {
    it('should set the save button to disabled true if the authenticaion code is blank', async () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;

      component.authenticationCode = "";
      component.disableSaveButton = false;

      component.onValueChanged("");

      expect(component.disableSaveButton).toEqual(true);
    });

    it('should set the save button to disabled true if the authenticaion code is just spaces', async () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;

      component.authenticationCode = "                 ";
      component.disableSaveButton = false;

      component.onValueChanged("");

      expect(component.disableSaveButton).toEqual(true);
    });

    it('should set the save button to disabled false if the authenticaion code contains any characters', async () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;

      component.authenticationCode = " te st  ";
      component.disableSaveButton = true;

      component.onValueChanged("");

      expect(component.disableSaveButton).toEqual(false);
    });
  });

  describe('onEnterKeyPressed', () => {
    it('should call save if disableSaveButton is false', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      const saveSpy = spyOn(component, 'onSave');

      component.disableSaveButton = false;
      component.onEnterKeyPressed("");
      expect(saveSpy).toHaveBeenCalled();
    });

    it('should NOT call save if disableSaveButton is true', () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent)
      const component = fixture.componentInstance;
      const saveSpy = spyOn(component, 'onSave');

      component.disableSaveButton = true;
      component.onEnterKeyPressed("");
      expect(saveSpy).not.toHaveBeenCalled();
    });
  });

  it('should navigate to /projects when onNavigateToHome() is called and projects feature flag is true', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureProjects$ = of(true);

    const fixture = TestBed.createComponent(McaaAuthenticationComponent)
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    component.onNavigateToHome();

    expect(routerSpy).toHaveBeenCalledWith(['projects']);
  });

  it('should navigate to /estimates when onNavigateToHome() is called and projects feature flag is false', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureProjects$ = of(false);

    const fixture = TestBed.createComponent(McaaAuthenticationComponent)
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    component.onNavigateToHome();

    expect(routerSpy).toHaveBeenCalledWith(['estimates']);
  });

  describe('Wizard State', () => {
    it('Should show the mcaa token entry form when wizard state is initial', async () => {
      const fixture = TestBed.createComponent(McaaAuthenticationComponent);
      fixture.detectChanges();

      await fixture.whenStable();

      const mcaaAuthenticationTitle = fixture.debugElement.query(By.css('#mcaaAuthenticationTitle')).nativeElement as HTMLDivElement;
      const authenticationCodeTextBox = fixture.debugElement.query(By.css('#authenticationCodeTextBox'));
      const buttonCancelMcaaAuthentication = fixture.debugElement.query(By.css('#buttonCancelMcaaAuthentication'));
      const buttonSaveMcaaAuthentication = fixture.debugElement.query(By.css('#buttonSaveMcaaAuthentication'));

      expect(mcaaAuthenticationTitle.innerText).toEqual('Enter your MCAA member token');
      expect(authenticationCodeTextBox).not.toBeNull();
      expect(buttonCancelMcaaAuthentication).not.toBeNull();
      expect(buttonSaveMcaaAuthentication).not.toBeNull();
    })

    it('Should show the authenticated text when wizard state is AuthPassed', () => {
      const mcaaFacade: McaaFacade = TestBed.inject(McaaFacade);
      mcaaFacade.mcaaAuthDetails$ = of({
        mcaaLinkDate: new Date(),
        mcaaToken: 'mcaaToken',
        mcaaTokenExpired: false
      })
      const fixture = TestBed.createComponent(McaaAuthenticationComponent);
      const component = fixture.componentInstance;
      component.wizardState = 'Authenticating';
      fixture.detectChanges();

      const mcaaAuthenticatedTitle = fixture.debugElement.query(By.css('#mcaaAuthenticatedTitle')).nativeElement as HTMLDivElement;
      const backToEstimatingButton = fixture.debugElement.query(By.css('#backToEstimatingButton'));

      expect(mcaaAuthenticatedTitle.innerText).toEqual('Your MCAA account has been authenticated!');
      expect(backToEstimatingButton).not.toBeNull();
    })

    it('Should show the failed authentication text when wizard state is AuthFailed', () => {
      const mcaaFacade: McaaFacade = TestBed.inject(McaaFacade);
      mcaaFacade.mcaaAuthDetails$ = of({
        mcaaLinkDate: new Date(),
        mcaaToken: 'mcaaToken',
        mcaaTokenExpired: true,
        invalidMcaaToken: true
      })
      const fixture = TestBed.createComponent(McaaAuthenticationComponent);
      const component = fixture.componentInstance;
      component.wizardState = 'Authenticating';
      fixture.detectChanges();

      const mcaaAuthenticationFailedTitle = fixture.debugElement.query(By.css('#mcaaAuthenticationFailedTitle')).nativeElement as HTMLDivElement;
      const explanationText = fixture.debugElement.query(By.css('#explanationText')).nativeElement as HTMLDivElement;
      const buttonContinueWithoutMcaa = fixture.debugElement.query(By.css('#buttonContinueWithoutMcaa'));
      const buttonTryAgain = fixture.debugElement.query(By.css('#buttonTryAgain'));

      expect(mcaaAuthenticationFailedTitle.innerText).toEqual('Authentication failed.');
      expect(explanationText.innerText).toEqual('The key you have entered is not valid. Contact your MCAA administrator or try again.');
      expect(buttonContinueWithoutMcaa).not.toBeNull();
      expect(buttonTryAgain).not.toBeNull();
    })

    it('should stop the stream which update the wizard state', () => {
      const mcaaSource = new BehaviorSubject({
        mcaaLinkDate: undefined,
        mcaaToken: undefined,
        mcaaTokenExpired: undefined,
        invalidMcaaToken: undefined
      });
      const mcaaFacade: McaaFacade = TestBed.inject(McaaFacade);
      mcaaFacade.mcaaAuthDetails$ = mcaaSource.asObservable();

      const fixture = TestBed.createComponent(McaaAuthenticationComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.wizardState = 'Authenticating';
      mcaaSource.next({
        mcaaLinkDate: new Date(),
        mcaaToken: 'mcaaToken',
        mcaaTokenExpired: false,
        invalidMcaaToken: false
      });
      expect(component.wizardState).toEqual('AuthPassed');

      fixture.destroy();

      component.wizardState = 'Authenticating';
      mcaaSource.next({
        mcaaLinkDate: new Date(),
        mcaaToken: 'mcaaToken',
        mcaaTokenExpired: true,
        invalidMcaaToken: true
      });
      expect(component.wizardState).toEqual('Authenticating');
    })
  })
});
