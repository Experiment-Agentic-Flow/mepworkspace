import { CredentialService, TpassVars } from './../services/credential.service';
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

  tpaasEnvValues: TpassVars[];

  constructor(private credentialService: CredentialService,
    private cookieService: CookieService,
    private router: Router,
    private store: Store<fromApp.AppState>, private route: ActivatedRoute) {

    this.tpaasEnvValues = credentialService.getTpassList();
  }

  isUserAuthenticated(): boolean {
    let isAuthenticated = false;
    // if there's no cookie return false
    if (!this.cookieService.check('auth')) {
      console.log('no cookie');
      return false;
    }
    const authCookie = this.cookieService.get('auth');
    const parts = authCookie.split(':');
    if (parts.length < 2) {
      return false;
    }

    console.log('cookie');
    const authToken = parts[0];
    this.credentialService.isSessionValid(authToken).subscribe(sessionToken => {
      console.log('back from isSessionValid');
      if (sessionToken != null) {
        console.log('I am authenticated ');
        this.store.dispatch(new fromUserActions.SetToken(sessionToken));
        isAuthenticated = true;
        this.router.navigate(['']);
      }
    })
    return isAuthenticated;
  }

  ngOnInit() {
    const tpassUrl = this.tpaasEnvValues.find(i => i.Name === 'tpassUrl');
    const redirectUrl = this.tpaasEnvValues.find(i => i.Name === 'redirectUrl');
    const clientIdQ = this.tpaasEnvValues.find(i => i.Name === 'clientIdQ');
    const clientId = this.tpaasEnvValues.find(i => i.Name === 'consumerKey');
    const consumerSecret = this.tpaasEnvValues.find(i => i.Name === 'consumerSecret');

    if (!this.isUserAuthenticated()) {

      console.log('not authenticated');
      // devnote: this variable is returned from tpass
      const code = this.route.snapshot.queryParams.code;
      if (code === undefined) {
        console.log('no code');
        window.location.href = tpassUrl.Value + redirectUrl.Value + clientIdQ.Value + clientId.Value;
      }
      else {
        const product = new Product();

        product.consumerKey = clientId.Value;
        product.consumerSecret = consumerSecret.Value;
        product.redirectUrl = redirectUrl.Value;

        console.log('logging in with code');
        this.credentialService.loginAuthViaTpass(code, product).subscribe(tpaasdata => {
          console.log('tpass data is ' + tpaasdata);
          if (tpaasdata) {
            this.store.dispatch(new fromUserActions.SetToken(tpaasdata));
            this.router.navigate(['']);
          }
        })
      }
    }
  }
}
