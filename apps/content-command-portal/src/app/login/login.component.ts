import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalService } from 'apps/analytics-portal/src/app/services/modal.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subscription } from 'rxjs';
import { IdentityService } from '../../../src/app/services/identity.service';
import { ProfilesService } from '@hcworkspace/analytics-portal/data-sharing';
import { StateService } from '../../../src/app/services/state.service';
import { AuthExchangeResponseModel } from '../models/auth-exchange-response-model.model';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  // an array of subscriptions (mainly authCodeExachange stuff) we will use to unsubscribe from later
  public subscriptions: Subscription[] = [];

  constructor(
    public route: ActivatedRoute,
    public stateService: StateService,
    public router: Router,
    public identityService: IdentityService,
  ) { var temp = route; }

  ngOnInit(): void {
    let authCode = '';
    this.route.queryParams.subscribe(params => {
      console.log('params', params)
      if('code' in params) {
        authCode = params['code'];
        console.log('code in params');
        this.stateService.setIsAuthenticated(true);
        this.router.navigateByUrl('/');
      }
      else {
        console.log('code not in params');
        this.router.navigateByUrl('/');
      }
    });

    this.initSubscriptions(authCode);
  }

  // this function exchanges the authcode and subscribes to certain values returned
  // this is to store the user's access token and id token in the state service so we
  // can display the name, set permissions, and other things
  public async initSubscriptions(authCode: string): Promise<void> {
    console.log('attempting to exchange authCode', authCode, ' for access token and id token');
    this.subscriptions.push(
      this.identityService.exchangeAuthCode(authCode).subscribe(
        async (response: AuthExchangeResponseModel) => {
          if (response.email.includes("trimble.com")) {
            this.stateService.setIsValidUser(true);
          }
          else {
            this.stateService.setIsValidUser(false);
            this.stateService.setIsAuthenticated(false);
            return;
          }
          this.stateService.setAccessToken(response.accessToken);
          this.stateService.setIdToken(response.idToken);
          await this.identityService.setUser(response);
        }
    ));
  }
}

