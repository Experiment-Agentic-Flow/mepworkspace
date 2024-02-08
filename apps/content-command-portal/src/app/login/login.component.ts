import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalService } from 'apps/analytics-portal/src/app/services/modal.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subscription } from 'rxjs';
import { IdentityService } from '../../../src/app/services/identity.service';
import { ProfilesService } from '@hcworkspace/analytics-portal/data-sharing';
import { StateService } from '../../../src/app/services/state.service';

@Component({
  selector: 'hcworkspace-login',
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
    public modalService: ModalService
  ) { }

  ngOnInit(): void {
    // if the user is already authenticated, redirect to the previous url
    if (this.stateService.isAuthenticated) {
      this.router.navigate(['/']);
      console.log('User is already authenticated, navigating to /');
    }
    this.route.queryParams.subscribe(params => {
      // if there is no auth code, redirect to the home page
      const authCode = params['code'];
      if (!authCode) {
        this.router.navigateByUrl('/');
      }
      this.initSubscriptions(authCode);
    })
  }

  public async initSubscriptions(authCode: string): Promise<void> {
    this.subscriptions.push()
  }
}
