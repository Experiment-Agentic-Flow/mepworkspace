import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { takeWhile } from 'rxjs/operators';
import { CredentialService, SetToken, AuthFacade } from '@hcworkspace/persist';
import { CookieService } from 'ngx-cookie-service';
import { AuthState } from '@hcworkspace/data-models/estimate-models';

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
    private route: ActivatedRoute,
    private cookieService: CookieService,
    private authFacade: AuthFacade) {  }

  isUserAuthenticated(): boolean {
    let isAuthenticated = false;
    let authData: AuthState = null;

    // pull the auth data from the store
    this.authState.pipe( takeWhile( () => this.alive  ) ).subscribe( as => {
      authData = as;
    });  

    const authToken = authData.token.accessToken;
    this.credentialService.isSessionValid(authToken).pipe(takeWhile(() => this.alive)).subscribe(sessionToken => {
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
    const productId = this.credentialService.productId;
    
    if (!this.isUserAuthenticated()) {

      // devnote: this variable is returned from tpass
      const code = this.route.snapshot.queryParams.code;
      console.info(`tpass code: [${code}]` );
      if (code === undefined) {
        window.location.href = tpassUrl + redirectUrl + clientIdQ + clientId;
      }
      else {

        this.credentialService.loginAuthViaTpass(code, productId).pipe(takeWhile(()=>this.alive)).subscribe(tpaasdata => {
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