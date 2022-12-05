/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DataSharingService } from '@hcworkspace/teklamep/shared/data-sharing';
import { Store, select } from '@ngrx/store';
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { AptrinsicService } from './aptrinsic.service';
import { first } from 'rxjs/operators';
import { IdentifyService } from './identify.service';
import { GainsightAccount } from '../models/gainsight-account.models';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';

@Injectable({
  providedIn: 'root',
})
export class GainsightHelper {
  boundMethodDataSharingConsent = 'setDataSharingConsent';
  public consent: Subject<boolean> = new Subject<boolean>();

  constructor(
    private readonly aptrinsicService: AptrinsicService,
    private readonly dataSharingService: DataSharingService,
    private readonly identifyService: IdentifyService,
    private readonly userInfoStore: Store<fromSharedState.UserInfoState>
  ) {}

  public setupDataSharing(
    gainsightKey: string,
    gainsightAccout: GainsightAccount,
    receivedConsent: string,
    boundObjectName: string
  ) {
    this.dataSharingService.consent.subscribe((userConsent) => {
      this.consent.next(userConsent);
      if (window[boundObjectName]) {
        window[boundObjectName][this.boundMethodDataSharingConsent](userConsent.toString());
      }
      if (userConsent) {
        this.setupGainsight(gainsightKey, gainsightAccout);
      }
      this.aptrinsicService.shouldTrackData(userConsent);
    });
    if (receivedConsent === '') {
      this.dataSharingService.showModal();
    } else if (receivedConsent?.toLocaleLowerCase() === 'true') {
      this.setupGainsight(gainsightKey, gainsightAccout);
      this.consent.next(true);
    }
  }

  private setupGainsight(gainsightKey: string, gainsightAccout: GainsightAccount) {
    this.userInfoStore.dispatch(fromSharedState.getUserInfo());
    this.userInfoStore
      .pipe(select(fromSharedState.getUserDetails))
      .pipe(first((data) => !!data))
      .subscribe((user) => {
        this.identifyService.setupAptrinsic(user, gainsightAccout, gainsightKey);
      });
  }
}