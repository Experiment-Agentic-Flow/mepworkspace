import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MepCredentialService } from '../services/credential.service';
import { MepAuthApi } from '../publicapi/MepAuthApi';
import { takeWhile } from 'rxjs/operators';
import { CookieService } from 'ngx-cookie-service';
import { McaaAuthDetails } from '../models/mcaa-auth-details.model';

@Component({
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {
  private alive = true;

  constructor(private credentialService: MepCredentialService,
    private router: Router,
    private appApi: MepAuthApi,
    private cookieService: CookieService,
    private route: ActivatedRoute) {  }

  isUserAuthenticated(): boolean {
    let isAuthenticated = false;

    this.appApi.token$.pipe( takeWhile( () => this.alive )  ).subscribe( token => {
      this.credentialService.isSessionValid(token).subscribe(sessionToken => {
        if (sessionToken != null) {
          this.appApi.setToken(sessionToken);
          isAuthenticated = true;
          this.checkMcaaAuthDetails();
          this.router.navigate(['']);
        }
      })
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
      if (code === undefined) {
        window.location.href = tpassUrl + redirectUrl + clientIdQ + clientId;
      }
      else {

        this.credentialService.loginAuthViaTpass(code, productId).subscribe(tpaasdata => {
          if (tpaasdata) {
            this.appApi.setToken(tpaasdata);
            this.checkMcaaAuthDetails();
            this.router.navigate(['']);
          }
        })
      }
    }
  }

  checkMcaaAuthDetails() {
    const mcaaAuthDetailsAsCookieString = this.cookieService.get('MEPMcaa');

    if (mcaaAuthDetailsAsCookieString) {
      const mcaaAuthDetails = JSON.parse(mcaaAuthDetailsAsCookieString);

      if (mcaaAuthDetails && this.isCookieMcaaAuthCookie(mcaaAuthDetails)) {
        this.appApi.authenticateMcaaToken(mcaaAuthDetails, true);
      }
    }
  }

  private isCookieMcaaAuthCookie(cookie): cookie is McaaAuthDetails
  {

    const mcaa = cookie as McaaAuthDetails;
    return  mcaa.mcaaTokenExpired != null && mcaa.mcaaLinkDate != null && mcaa.mcaaToken != null;

  }

  ngOnDestroy() {
    this.alive = false;
  }
}
