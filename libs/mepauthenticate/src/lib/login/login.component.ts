import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MepCredentialService } from '../services/credential.service';
import { MepAuthApi } from '../publicapi/MepAuthApi';
import { WindowToken } from '../config/MepAuthConfigService';

@Component({
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {
  private alive = true;

  constructor(
    private credentialService: MepCredentialService,
    private mepAuthenticationApi: MepAuthApi,
    private route: ActivatedRoute,
    @Inject(WindowToken) private windowService: Window
  ) {}

  ngOnInit() {
    const tpassUrl = this.credentialService.tpassUrl;
    const redirectUrl = this.credentialService.redirectUrl;
    const clientIdQ = this.credentialService.clientIdQ;
    const clientId = this.credentialService.consumerKey;
    const productId = this.credentialService.productId;

    // Confirm the auth token is valid

    const code = this.route.snapshot.queryParams.code;
    if (code === undefined) {
      this.windowService.location.href = tpassUrl + redirectUrl + clientIdQ + clientId;
    } else {
      this.mepAuthenticationApi.loginViaTpass(code, productId);
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
