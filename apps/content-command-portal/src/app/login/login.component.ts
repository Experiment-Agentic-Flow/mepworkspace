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
    console.log('redirecting to TID login');
    this.identityService.navigateToTIDLogin(location.origin);
    this.route.queryParams.subscribe(params => {
      console.log('params', params)
      if('code' in params) {
        console.log('code in params');
        this.stateService.setIsAuthenticated(true);
        this.router.navigateByUrl('/');
      }
    });
  }
}

