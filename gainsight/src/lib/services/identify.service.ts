/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import {
  GainsightUser,
  GainsightAccount
} from '@contentselectorworkspacenew/shared/gainsight';
import { IUser } from 'libs/shared/user-info/src/lib/models/user-details.models';

@Injectable({
  providedIn: 'root'
})
export class IdentifyService {
  // Default user
  public static userFields: GainsightUser = {
    // Required for logged in app users
    id: 'unique-user-id-2',
    email: 'psUser@address2.com',
    firstName: 'Jan',
    lastName: 'D',
    // unix time in ms
    signUpDate: 1522697426479
  };

  // Default product selector account
  public static defaultPSAccount: GainsightAccount = {
    id: 'PS', // Required
    name: 'Product Selector',
    Program: 'Platinum' // flat custom attributes
  };

  // Default account
  public static defaultESAccount: GainsightAccount = {
    id: 'ES1', // Required
    name: 'Element Selector',
    Program: 'Platinum' // flat custom attributes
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
