import { Component, ViewChild, EventEmitter, Output, OnDestroy } from '@angular/core';
import { DxFormComponent } from 'devextreme-angular';
import { Observable, of, Subscription } from 'rxjs';
import { AuthFacade } from '@hcworkspace/persist';
import { LicenseFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-mcaa-authentication',
  templateUrl: './mcaa-authentication.component.html',
  styleUrls: ['./mcaa-authentication.component.scss']
})
export class McaaAuthenticationComponent implements OnDestroy {
  @ViewChild(DxFormComponent, { static: true }) mcaaAuthenticationForm: DxFormComponent;

  validMcaaTokenFormat = false;
  showAuthenticating = false;
  showAuthenticationInput = true;
  showAuthenticated = false;
  authenticationCode = "";
  showAuthenticationFailed = false;
  showBusy$: Observable<boolean>;
  mcaaAuthDetailsSub: Subscription;
  featureToggleData$ = this.licenseService.featureFlagData$;

  @Output() cancelled: EventEmitter<boolean> = new EventEmitter();
  @Output() completedSuccessfully: EventEmitter<boolean> = new EventEmitter();
  @Output() failedAuthorisation: EventEmitter<boolean> = new EventEmitter();

  constructor(private licenseService: LicenseFacade, private authFacade: AuthFacade) {
    this.mcaaAuthDetailsSub = authFacade.mcaaAuthDetails$.pipe(
    ).subscribe(mcaaDetails => {
      if (this.showAuthenticating) {
          this.showAuthenticating = false;
          this.showAuthenticated = mcaaDetails.mcaaTokenExpired;
          this.showAuthenticationFailed = !this.showAuthenticated;
          this.showBusy$ = of(false);
        }
      });
  }

  ngOnDestroy(): void {
    this.mcaaAuthDetailsSub.unsubscribe();
  }

  private isValidMcaaTokenFormat() {
    var lettersAndNumbers = /^[0-9a-zA-Z]+$/;
    return this.authenticationCode.match(lettersAndNumbers) !== null && this.authenticationCode.length === 32;
  }

  valueChanged(e) {
    this.validMcaaTokenFormat = this.isValidMcaaTokenFormat();
  }

  resetWizard() {
    this.showAuthenticated = false;
    this.showAuthenticationFailed = false;
    this.showAuthenticating = false;
    this.showAuthenticationInput = true;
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
    this.showAuthenticating = true;
    this.showAuthenticationInput = false;
    this.showBusy$ = of(true);
    this.authFacade.authenticateMcaaToken(this.authenticationCode);
  }

  onTryAgain() {
    this.resetWizard();
  }
}