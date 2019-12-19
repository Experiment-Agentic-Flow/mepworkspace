import { Component, EventEmitter, ViewChild, Output, AfterViewInit, OnDestroy } from '@angular/core';
import { DxTextBoxComponent } from 'devextreme-angular';
import { Observable, of, Subscription } from 'rxjs';
import { AuthFacade } from '@hcworkspace/persist';
import { LicenseFacade } from '@hcworkspace/persist';
import { Router } from '@angular/router';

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
  featureToggleData$ = this.licenseFacade.featureFlagData$;
  disableSaveButton = true;

  constructor(private licenseFacade: LicenseFacade, private authFacade: AuthFacade, private router: Router) {
    this.mcaaAuthDetailsSub = authFacade.mcaaAuthDetails$.pipe(
    ).subscribe(mcaaDetails => {
      if (this.wizardState === 'Authenticating') {
        if (mcaaDetails && mcaaDetails.mcaaToken && !mcaaDetails.mcaaTokenExpired && !mcaaDetails.invalidMcaaToken) {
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

  onValueChanged(e){
    this.disableSaveButton = this.authenticationCode.trim().length < 1;
  }

  ngAfterViewInit() {
    this.authenticationCodeTextBox.instance.focus();
  }

  resetWizard() {
    this.wizardState = 'Initial';
  }

  onSave() {
    this.authenticationCode = this.authenticationCode.trim();
    this.wizardState = 'Authenticating';
    this.showBusy$ = of(true);
    this.authFacade.authenticateMcaaToken({
      mcaaToken: this.authenticationCode,
      mcaaLinkDate: null,
      mcaaTokenExpired: false
    }, false);
  }

  onNavigateToEstimates() {
    this.router.navigate(['/estimates']);
  }

  onTryAgain() {
    this.resetWizard();
  }

  onEnterKeyPressed(event: any) {
    if (!this.disableSaveButton) {
      this.onSave();
    }
  }
}