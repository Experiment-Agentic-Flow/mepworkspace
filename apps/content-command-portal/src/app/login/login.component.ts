import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalService } from 'apps/analytics-portal/src/app/services/modal.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subscription } from 'rxjs';
import { IdentityService } from '../../../src/app/services/identity.service';
import { ProfilesService } from '@hcworkspace/analytics-portal/data-sharing';
import { StateService } from '../../../src/app/services/state.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  public subscriptions: Subscription[] = [];

  constructor(
    public route: ActivatedRoute,
    public stateService: StateService,
    public router: Router,
    public identityService: IdentityService,
    public profilesService: ProfilesService,
  ) { var temp = route; }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      // if there is no auth code, redirect to the home page
      const authCode = params['code'];
      console.log('auth code:', authCode);
      if (!authCode) {
        console.log('No auth code found, redirecting to /');
        this.identityService.navigateToTIDLogin(location.origin);
      }
      else {
        console.log('Auth code found, setting isAuthenticated to true');
        this.stateService.setIsAuthenticated(true);
      }
    });
    console.log('redirecting to TID login');
    this.identityService.navigateToTIDLogin(location.origin);
    console.log('am i back here?');
  }

}

