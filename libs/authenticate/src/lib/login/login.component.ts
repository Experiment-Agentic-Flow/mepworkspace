import { CredentialService } from './../services/credential.service';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Product } from '../model/credentials.model'
import { Store } from '@ngrx/store';
import { SetToken } from '../+ngstate/actions/actions';
import { AuthState } from '../+ngstate/reducers/auth.reducer';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {
  private alive = true;
  private authState = this.store.select('auth');

  constructor(private credentialService: CredentialService,
    private router: Router,
    private store: Store<{auth: AuthState}>,
    private route: ActivatedRoute) {  }

  isUserAuthenticated(): boolean {
    let isAuthenticated = false;
    let authData: AuthState = null;

    // pull the auth data from the store
    this.authState.pipe( takeWhile( () => this.alive  ) ).subscribe( as => {
      authData = as;
    });  

    const authToken = authData.accessToken;
    this.credentialService.isSessionValid(authToken).subscribe(sessionToken => {
      if (sessionToken != null) {
        this.store.dispatch(new SetToken(sessionToken));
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
    const clientId = this.credentialService.consumerKey;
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
            this.store.dispatch(new SetToken(tpaasdata));
            this.router.navigate(['']);
          }
        })
      }
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
