import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MepCredentialService } from '../services/credential.service';
import { MepAuthApi } from '../publicapi/MepAuthApi';
import { takeWhile, take } from 'rxjs/operators';

@Component({
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {
  private alive = true;

  constructor(private credentialService: MepCredentialService, private router: Router, private appApi: MepAuthApi, private route: ActivatedRoute) { }

  ngOnInit() {
    const tpassUrl = this.credentialService.tpassUrl;
    const redirectUrl = this.credentialService.redirectUrl;
    const clientIdQ = this.credentialService.clientIdQ;
    const clientId = this.credentialService.consumerKey;
    const productId = this.credentialService.productId;

    // Confirm the auth token is valid
    this.credentialService.isSessionValid('').pipe(
      takeWhile(() => this.alive)
    ).subscribe(response => {
      if (response && response.accessToken !== "") {
        this.appApi.validAuthentication$.pipe(
          take(1)
        ).subscribe(v => {
          if (!v) {
            this.appApi.logout();
          }
          this.router.navigate(['']);
        });
      }
      else {
        const code = this.route.snapshot.queryParams.code;
        // console.info(`tpass code: [${code}]`);
        if (code === undefined) {
          window.location.href = tpassUrl + redirectUrl + clientIdQ + clientId;
        }
        else {
          // console.log('login via tpass');
          this.credentialService.loginAuthViaTpass(code, productId).pipe(
            takeWhile(() => this.alive)
          ).subscribe(res => {
            // console.log('all good');
            this.appApi.setToken(res);
            this.router.navigate(['']);
          })
        }
      }
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
