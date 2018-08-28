import { CredentialService } from './../services/credential.service';
import { ToastService } from './../services/toast.service';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import {Credentials, Product} from '../model/credentials.model'
import { Subscription } from 'rxjs';
import * as fromActionReducer from '../+state/user.reducer'
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import * as fromApp from '../store/app.reducer';
 
@Component({
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {
  credentialPopupVisible = false;
  credentials: Credentials;
  // resetPasswordFormValues: PasswordViewModel;
  popupVisible: boolean;
  errorMessage: string;
  subscriptionAuthService: Subscription;
  authState: Observable<fromActionReducer.UserState>;
  _tpass: string;
  buttonOptions: any = {
    text: 'SIGN IN',
    useSubmitBehavior: true,
    width: '100%'
  };

  popupbuttonClicked() {
    this.credentialPopupVisible = true;
  }
  constructor(private credentialService: CredentialService,
    private toastService: ToastService, private router: Router,
    private store: Store<fromApp.AppState>, private route: ActivatedRoute) { }

  ngOnInit() {
    //TODO: move to environement variables
    const tpassUrl = 'https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=';
    //const redirectUrl = 'https://localhost:4200/login';
    const redirectUrl = 'https://localhost:44321/home/index';
     
    const clientIdQ  = '&client_id=';
    const clientId = 'X1Mmy6_NtqZf7bOCjIsaud15Ugga';
    //this._tpass = 'https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=http://localhost:4200/byeworld&client_id=X1Mmy6_NtqZf7bOCjIsaud15Ugga';
    this._tpass = tpassUrl+redirectUrl+clientIdQ+clientId;
    
    

  
    //const code = this.route.snapshot.queryParams['id'];
    const code = this.route.snapshot.queryParams.code;
     // devnote:  if code is empty call tpass else call authentication service via credentialservice sending code sent from tpaas
    if (code === undefined){
      window.location.href = this._tpass;
    } else {

      const product = new Product();
      //TODO: access values from environment
      product.consumerKey = 'X1Mmy6_NtqZf7bOCjIsaud15Ugga';
      product.consumerSecret = 'M4vzhKA2KcGyO8_GC2KqCfh2DGIa';
      product.redirectUrl = redirectUrl;

      this.subscriptionAuthService = this.credentialService.loginAuthViaTpass(code, product).subscribe(data => { },
        (errorResponse) => {
          console.log(errorResponse);
          this.popupVisible = true;
        });
    }

   
    // this.credentials = new Credentials();
    // this.credentials.username = '';
    // this.credentials.password = '';
    this.authState = this.store.select('auth');
  }

  onFormSubmit() {
    this.subscriptionAuthService = this.credentialService.loginAuth(this.credentials).subscribe(data => { },
      (errorResponse) => {
        console.log(errorResponse);
        this.popupVisible = true;
      });
  }

  // onFormForgotPasswordSubmit() {
  //   this.subscriptionAuthService = this.credentialService.forgotPassword(this.resetPasswordFormValues).subscribe(data => { },
  //     (errorResponse) => {
  //       console.log(errorResponse);
  //       this.popupVisible = true;
  //     });
  // }


  ngOnDestroy() {
    if (this.subscriptionAuthService) {
      this.subscriptionAuthService.unsubscribe();
    }
  }
}
