import { SetToken } from './../+state/user.actions';
import { environment } from './../environments/environment';
import { CredentialService } from './../services/credential.service';
import { ToastService } from './../services/toast.service';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Product } from '../model/credentials.model'
import { Subscription } from 'rxjs';
import * as fromActionReducer from '../+state/user.reducer'
import * as fromUserActions from '../+state/user.actions';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import * as fromApp from '../store/app.reducer';

@Component({
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {

  errorMessage: string;
  subscriptionAuthService: Subscription;
  authState: Observable<fromActionReducer.UserState>;
  tpassUrl: string;

  constructor(private credentialService: CredentialService,
    private toastService: ToastService, private router: Router,
    private store: Store<fromApp.AppState>, private route: ActivatedRoute) { }
  authenticated: boolean;
  ngOnInit() {
    this.authState = this.store.select('auth');
    const tpassUrl = environment.tpassUrl;
    const redirectUrl = environment.redirectUrl;
    const clientIdQ = environment.clientIdQ;
    const clientId = environment.consumerKey;



    this.authState.subscribe(data => {
      this.authenticated = data.authenticated;

      if (!this.authenticated) {
        this.tpassUrl = tpassUrl + redirectUrl + clientIdQ + clientId;

        // devnote: this variable is returned from tpass
        const code = this.route.snapshot.queryParams.code;
        // devnote:  if code is empty call tpass 
        // else call authentication service via credentialservice sending code sent from tpaas
        if (code === undefined) {
          window.location.href = this.tpassUrl;
        }
        else {
          const product = new Product();

          product.consumerKey = environment.consumerKey;
          product.consumerSecret = environment.consumerSecret;
          product.redirectUrl = redirectUrl;

          this.subscriptionAuthService = this.credentialService.loginAuthViaTpass(code, product).subscribe(tpaasdata => {
            this.store.dispatch(new fromUserActions.SetToken(tpaasdata));
          },
          (errorResponse) => {

            console.log(errorResponse);
          });
        }
      }

    });

  }

  ngOnDestroy() {
    if (this.subscriptionAuthService) {
      this.subscriptionAuthService.unsubscribe();
    }
  }
}
