import { Component, ViewChild, AfterViewInit, OnDestroy, OnInit } from '@angular/core';
import { DxTextBoxComponent } from 'devextreme-angular';
import { Observable, of } from 'rxjs';
import { Router } from '@angular/router';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

type WizardState = 'Initial' | 'Authenticating' | 'AuthPassed' | 'AuthFailed';

@Component({
  selector: 'mep-mcaa-authentication',
  templateUrl: './mcaa-authentication.component.html',
  styleUrls: ['./mcaa-authentication.component.scss']
})
export class McaaAuthenticationComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild("authenticationCodeTextBoxRef") authenticationCodeTextBox: DxTextBoxComponent;

  validMcaaTokenFormat = false;
  authenticationCode = "";
  wizardState: WizardState = 'Initial';
  showBusy$: Observable<boolean>;
  featureToggleData$ = this.stateService.featureFlagData$;
  disableSaveButton = true;
  private isAlive = true;
  userHome: string;

  constructor(
    private stateService: StateService, 
    private mcaaFacade: McaaFacade, 
    private router: Router,
  ) { }

  ngOnInit() {
    this.mcaaFacade.mcaaAuthDetails$.pipe(takeWhile(() => this.isAlive)).subscribe(mcaaDetails => {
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

    this.stateService.featureProjects$.pipe(take(1)).subscribe(featureProjects => {
      this.userHome = featureProjects ? 'projects' : 'estimates';
    });
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  onValueChanged(event) {
    this.disableSaveButton = this.authenticationCode.trim().length < 1;
  }

  ngAfterViewInit() {
    if (this.authenticationCodeTextBox) {
      this.authenticationCodeTextBox.instance.focus();
    }
  }

  resetWizard() {
    this.wizardState = 'Initial';
  }

  onSave() {
    this.authenticationCode = this.authenticationCode.trim();
    this.wizardState = 'Authenticating';
    this.showBusy$ = of(true);
    this.mcaaFacade.authenticateMcaaToken({
      mcaaToken: this.authenticationCode,
      mcaaLinkDate: null,
      mcaaTokenExpired: false
    }, false);
  }

  onNavigateToHome() {
    this.router.navigate([this.userHome]);
  }

  onTryAgain() {
    this.resetWizard();
  }

  onEnterKeyPressed(event) {
    if (!this.disableSaveButton) {
      this.onSave();
    }
  }
}