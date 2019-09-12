import { Component, OnInit, ViewChild, EventEmitter, Output } from '@angular/core';
import { DxFormComponent } from 'devextreme-angular';
import { Observable, of, merge, timer } from 'rxjs';
import { mapTo, delay, map, tap } from 'rxjs/operators';

@Component({
  selector: 'mep-mcaa-authentication',
  templateUrl: './mcaa-authentication.component.html',
  styleUrls: ['./mcaa-authentication.component.scss']
})
export class McaaAuthenticationComponent implements OnInit {
  @ViewChild(DxFormComponent, { static: true }) mcaaAuthenticationForm: DxFormComponent;

  validMcaaTokenFormat = false;
  showAuthenticating = false;
  showAuthenticationInput = true;
  showAuthenticated = false;
  authenticationCode = "";
  showAuthenticationFailed = false;
  showBusy$: Observable<boolean>;

  //temporary mocking code
  mockFailedAuthentication = false;

  @Output() cancelled: EventEmitter<boolean> = new EventEmitter();
  @Output() completed: EventEmitter<boolean> = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }
  
  valueChanged(e) {
    var lettersAndNumbers = /^[0-9a-zA-Z]+$/;
    this.validMcaaTokenFormat = this.authenticationCode.match(lettersAndNumbers) && this.authenticationCode.length === 32;

    //Temporary mock code
    if (this.authenticationCode.startsWith("FAIL")){
      this.mockFailedAuthentication = true;
    }
  }
  
  onCancel() {
    this.showAuthenticated =  false;
    this.validMcaaTokenFormat = false;
    this.showAuthenticationFailed = false;
    this.showAuthenticating = false;
    this.showAuthenticationInput = true;
    this.cancelled.emit(true);
  }

  onSuccess() {
    this.completed.emit(true);
  }

  onSave() {
    this.showAuthenticating = true;
    this.showAuthenticationInput = false;

    this.showBusy$ = of(true);
    setTimeout(() => {
      this.showAuthenticated =  !this.mockFailedAuthentication;
      this.showAuthenticationFailed = this.mockFailedAuthentication;
      this.showAuthenticating = false;
      this.showBusy$ = of(false);
    },3000);
  }

  onTryAgain(){
    this.showAuthenticated =  false;
    this.showAuthenticationFailed = false;
    this.showAuthenticating = false;
    this.showAuthenticationInput = true;   
  }

   
}
