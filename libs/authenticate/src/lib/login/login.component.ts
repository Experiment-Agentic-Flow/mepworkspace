import { CredentialService } from './../services/credential.service';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Product } from '../model/credentials.model'
import * as fromUserActions from '../+state/user.actions';
import { Store } from '@ngrx/store';
import * as fromApp from '../store/app.reducer';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  // tpaasEnvValues: TpassVars[];

  constructor(private credentialService: CredentialService,
    private cookieService: CookieService,
    private router: Router,
    private store: Store<fromApp.AppState>, private route: ActivatedRoute) {

    // this.tpaasEnvValues = credentialService.getTpassList();
  }

  isUserAuthenticated(): boolean {
    let isAuthenticated = false;
    // if there's no cookie return false
    if (!this.cookieService.check('auth')) {
      return false;
    }
    const authCookie = this.cookieService.get('auth');
    const parts = authCookie.split(':');
    if (parts.length < 2) {
      return false;
    }

    const authToken = parts[0];
    this.credentialService.isSessionValid(authToken).subscribe(sessionToken => {
      if (sessionToken != null) {
        this.store.dispatch(new fromUserActions.SetToken(sessionToken));
        isAuthenticated = true;
        this.router.navigate(['']);
      }
    })
    return isAuthenticated;
  }

  ngOnInit() {
    const tpassUrl = this.credentialService.tpassUrl;
    const redirectUrl = this.credentialService.redirectUrl;
    const clientIdQ = this.credentialService.clientIdQ;
    const clientId = this.credentialService.clientIdQ;
    const consumerSecret = this.credentialService.consumerSecret;

    if (!this.isUserAuthenticated()) {

      // devnote: this variable is returned from tpass
      const code = this.route.snapshot.queryParams.code;
      if (code === undefined) {
        window.location.href = tpassUrl + redirectUrl + clientIdQ + clientId;
      }
      else {
        const product = new Product();

        product.consumerKey = clientId;
        product.consumerSecret = consumerSecret;
        product.redirectUrl = redirectUrl;

        this.credentialService.loginAuthViaTpass(code, product).subscribe(tpaasdata => {
          if (tpaasdata) {
            this.store.dispatch(new fromUserActions.SetToken(tpaasdata));
            this.router.navigate(['']);
          }
        })
      }
    }
  }
}
