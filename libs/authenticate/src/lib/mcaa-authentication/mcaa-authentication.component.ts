import { Component, OnInit,  EventEmitter, ViewChild, Output, AfterViewInit } from '@angular/core';
import { DxFormComponent, DxTextBoxComponent } from 'devextreme-angular';
import { Observable, of, merge, timer } from 'rxjs';
import { mapTo, delay, map, tap } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-mcaa-authentication',
  templateUrl: './mcaa-authentication.component.html',
  styleUrls: ['./mcaa-authentication.component.scss']
})
export class McaaAuthenticationComponent implements OnInit, AfterViewInit {
  @ViewChild("authenticationCodeTextBoxRef", {static:false}) authenticationCodeTextBox: DxTextBoxComponent;

  validMcaaTokenFormat = false;
  showAuthenticating = false;
  showAuthenticationInput = true;
  showAuthenticated = false;
  authenticationCode = "";
  showAuthenticationFailed = false;
  showBusy$: Observable<boolean>;
  featureToggleData$ = this.licenseService.featureFlagData$;

  @Output() cancelled: EventEmitter<boolean> = new EventEmitter();
  @Output() completedSuccessfully: EventEmitter<boolean> = new EventEmitter();
  @Output() failedAuthorisation: EventEmitter<boolean> = new EventEmitter();

  constructor(private licenseService: LicenseFacade) {     
  }

  ngOnInit() {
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

  resetWizard(){
    this.showAuthenticated =  false;
    this.showAuthenticationFailed = false;
    this.showAuthenticating = false;
    this.showAuthenticationInput = true;
  }

  onCompletedSuccesfully(){
    this.resetWizard();
    this.completedSuccessfully.emit(true);
  }

  onContinueWithout(){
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

    //mock code
    let mockFailedAuthentication = false;
    if (this.authenticationCode.startsWith("FAIL")){
      mockFailedAuthentication = true;
    }

    //mock code
    this.showBusy$ = of(true);
    setTimeout(() => {
      this.showAuthenticated =  !mockFailedAuthentication;
      this.showAuthenticationFailed = mockFailedAuthentication;
      this.showAuthenticating = false;
      this.showBusy$ = of(false);
    },3000);
  }

  onTryAgain(){
    this.resetWizard();
  }

   
}
