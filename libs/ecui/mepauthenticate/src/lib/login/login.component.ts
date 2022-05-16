import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MepCredentialService } from '../services/credential.service';
import { MepAuthApi } from '../publicapi/MepAuthApi';
import { takeWhile } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { WindowToken } from '../config/MepAuthConfigService';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {
  private alive = true;

  constructor(private credentialService: MepCredentialService, private router: Router, private appApi: MepAuthApi, private route: ActivatedRoute, @Inject(WindowToken) private windowService: Window) { }

  ngOnInit() {
    const tpassUrl = this.credentialService.tpassUrl;
    const redirectUrl = this.credentialService.redirectUrl;
    const clientIdQ = this.credentialService.clientIdQ;
    const clientId = this.credentialService.consumerKey;
    const productId = this.credentialService.productId;

    // Confirm the auth token is valid
    this.appApi.validAuthentication$.pipe(
      watch('valid auth token', 500),
      takeWhile(() => this.alive)
    ).subscribe( isValid => {

      if (isValid) {
        this.router.navigate(['']);
      }
      else {
        const code = this.route.snapshot.queryParams.code;
        if (code === undefined) {
          this.windowService.location.href = tpassUrl + redirectUrl + clientIdQ + clientId;
        }
        else {
          this.credentialService.loginAuthViaTpass(code, productId).pipe(
            takeWhile(() => this.alive)
          ).subscribe(res => {
            this.appApi.setToken(res);
            this.router.navigate(['']);
          })
        }
      }
    })
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
