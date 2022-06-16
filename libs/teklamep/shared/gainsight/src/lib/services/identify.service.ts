/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { GainsightUser, GainsightAccount } from '@hcworkspace/teklamep/shared/gainsight';
import { IUser } from '@hcworkspace/teklamep/shared/user-info';

@Injectable()
export class IdentifyService {
  // Default user
  public static userFields: GainsightUser = {
    // Required for logged in app users
    id: 'unique-user-id',
    email: 'psUser@address.com',
    firstName: 'Jan',
    lastName: 'Do',
    localization: 'en',
  };

  // Default content browser account
  public static defaultCBAccount: GainsightAccount = {
    id: 'CB', // Required
    name: 'Content Browser',
    Program: 'Platinum', // flat custom attributes
  };

  // Default account
  public static defaultESAccount: GainsightAccount = {
    id: 'ES1', // Required
    name: 'Element Selector',
    Program: 'Platinum', // flat custom attributes
  };

  // Default system manager account
  public static defaultSMAccount: GainsightAccount = {
    id: 'SM', // Required
    name: 'Sysyem Manager',
    Program: 'Platinum', // flat custom attributes
  };

  // Default quick connector account
  public static defaultQCAccount: GainsightAccount = {
    id: 'QC', // Required
    name: 'Quick Connector Manager',
    Program: 'Platinum', // flat custom attributes
  };

  /**
   * Setups aptrinsic
   */
  setupAptrinsic(user: IUser, account: GainsightAccount) {
    const aptrinsic = 'aptrinsic';
    if (window[aptrinsic]) {
      const userFields = user;
      const accountFields = account;
      window[aptrinsic]('identify', userFields, accountFields);
    }
  }
}
