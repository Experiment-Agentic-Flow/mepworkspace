import { Component, EventEmitter, ViewChild, Output, AfterViewInit, OnDestroy } from '@angular/core';
import { DxTextBoxComponent } from 'devextreme-angular';
import { Observable, of, Subscription } from 'rxjs';
import { AuthFacade } from '@hcworkspace/persist';
import { LicenseFacade } from '@hcworkspace/persist';

type WizardState =
| 'Initial'
| 'Authenticating'
| 'AuthPassed'
| 'AuthFailed'
;

@Component({
  selector: 'mep-mcaa-authentication',
  templateUrl: './mcaa-authentication.component.html',
  styleUrls: ['./mcaa-authentication.component.scss']
})
export class McaaAuthenticationComponent implements AfterViewInit, OnDestroy {
  @ViewChild("authenticationCodeTextBoxRef", {static:false}) authenticationCodeTextBox: DxTextBoxComponent;

  validMcaaTokenFormat = false;
  authenticationCode = "";
  wizardState: WizardState = 'Initial';
  showBusy$: Observable<boolean>;
  mcaaAuthDetailsSub: Subscription;
  featureToggleData$ = this.licenseService.featureFlagData$;

  @Output() cancelled: EventEmitter<boolean> = new EventEmitter();
  @Output() completedSuccessfully: EventEmitter<boolean> = new EventEmitter();
  @Output() failedAuthorisation: EventEmitter<boolean> = new EventEmitter();

  constructor(private licenseService: LicenseFacade, private authFacade: AuthFacade) {
    this.mcaaAuthDetailsSub = authFacade.mcaaAuthDetails$.pipe(
    ).subscribe(mcaaDetails => {
      if (this.wizardState === 'Authenticating') {
        if (mcaaDetails && mcaaDetails.mcaaToken && !mcaaDetails.mcaaTokenExpired) {
          this.wizardState = 'AuthPassed';
        }
        else {
          this.wizardState = 'AuthFailed';
        }
        this.showBusy$ = of(false);
      }
    });
  }

  ngOnDestroy(): void {
    this.mcaaAuthDetailsSub.unsubscribe();
  }

  ngAfterViewInit() {
    this.authenticationCodeTextBox.instance.focus();
  }

  private isValidMcaaTokenFormat(){
    var lettersAndNumbers = /^[0-9a-zA-Z]+$/;
    return this.authenticationCode.match(lettersAndNumbers) !== null && this.authenticationCode.length === 32;
  }

  valueChanged(e) {
    this.validMcaaTokenFormat = this.isValidMcaaTokenFormat();
  }

  resetWizard() {
    this.wizardState = 'Initial';
  }

  onCompletedSuccesfully() {
    this.resetWizard();
    this.completedSuccessfully.emit(true);
  }

  onContinueWithout() {
    this.resetWizard();
    this.failedAuthorisation.emit(true);
  }

  onCancel() {
    this.resetWizard();
    this.cancelled.emit(true);
  }

  onSave() {
    this.wizardState = 'Authenticating';
    this.showBusy$ = of(true);
    this.authFacade.authenticateMcaaToken({
      mcaaToken: this.authenticationCode,
      mcaaLinkDate: null,
      mcaaTokenExpired: false
    });
  }

  onTryAgain() {
    this.resetWizard();
  }
}