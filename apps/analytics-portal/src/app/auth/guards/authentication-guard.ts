/*
* Copyright © 2021, Trimble Inc.
* All rights reserved.
*
* The entire contents of this file is protected by U.S. and
* International Copyright Laws. Unauthorized reproduction,
* reverse-engineering, and distribution of all or any portion of
* the code contained in this file is strictly prohibited and may
* result in severe civil and criminal penalties and will be
* prosecuted to the maximum extent possible under the law.
*
* CONFIDENTIALITY
*
* This source code and all resulting intermediate files, as well as the
* application design, are confidential and proprietary trade secrets of
* Trimble Inc.
*/

import { CanActivate, Router } from '@angular/router';
import { Injectable, OnDestroy } from '@angular/core';
import { StateService } from '../../../../src/app/services/state.service';
import { IdentityService } from '../../../../src/app/services/identity.service';
import { Subscription } from 'rxjs';
import { ProfilesService } from 'libs/shared/data-sharing/util/src/lib/services/profiles.service';

@Injectable()
export class AuthenticationGuard implements CanActivate, OnDestroy{
  public subscriptions: Subscription[] = [];

  constructor(
    public stateService: StateService,
    private identityService: IdentityService,
    public profilesService: ProfilesService,
    private router: Router,
    ) { }

  ngOnDestroy() {
    this.subscriptions.forEach(s => s.unsubscribe());
  }
  async canActivate(): Promise<boolean>  {
    if (!this.stateService.hasValidToken) {
      this.identityService.navigateToTIDLogin(location.pathname);
      return false;
    }
    if(!this.stateService.currentUser.tosAccepted) {
      this.router.navigateByUrl('/terms');
      return false;
    }
    const userRelationsList = await this.getUserRelationsList();
    const dataSharingPreference = this.profilesService.accepted(userRelationsList);
    this.stateService.setDataSharingAccepted(dataSharingPreference);

    return true;
  }

  async getUserRelationsList() {
    return (await this.profilesService.getUserRelations(this.stateService.currentUser.userId).toPromise()).data;
  }
}
