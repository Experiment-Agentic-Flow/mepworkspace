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
import { Injectable } from '@angular/core';
import { StateService } from 'src/app/services/state.service';
import { IdentityService } from 'src/app/services/identity.service';
import { UserService } from 'src/app/services/user.service';
import { environment } from 'src/environments/environment';

@Injectable()
export class AuthenticationGuard implements CanActivate {

  constructor(
      public stateService: StateService,
      private identityService: IdentityService,
      private router: Router,
  ) { }

  async canActivate(): Promise<boolean>  {
    if (!this.stateService.hasValidToken) {
      this.identityService.navigateToTIDLogin(location.pathname);
      return false;
    }
    if(!this.stateService.currentUser.tosAccepted) {
      this.router.navigateByUrl('/terms');
      return false;
    }

    return true;
  }
}
