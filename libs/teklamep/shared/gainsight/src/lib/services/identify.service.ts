/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { GainsightUser, GainsightAccount } from '@hcworkspace/teklamep/shared/gainsight';
import { IUser } from '@hcworkspace/teklamep/shared/user-info';

@Injectable()
export class IdentifyService {
  private aptrinsicScript;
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
  setupAptrinsic(user: IUser, account: GainsightAccount, scriptKey: string) {
    const aptrinsic = 'aptrinsic';
    if (scriptKey && !this.aptrinsicScript) {
      this.aptrinsicScript = document.createElement('script');
      this.aptrinsicScript.type = 'text/javascript';
      var code = `(function gainsight(n, t, a, e, co) { var i = 'aptrinsic'; (n[i] = n[i] || function () { (n[i].q = n[i].q || []).push(arguments); }), (n[i].p = e); n[i].c = co; var r = t.createElement('script'); (r.async = !0), (r.src = a + '?a=' + e); var c = t.getElementsByTagName('script')[0]; c.parentNode.insertBefore(r, c); })(window, document, 'https://web-sdk.aptrinsic.com/api/aptrinsic.js', '${scriptKey}'); `;
      try {
        this.aptrinsicScript.appendChild(document.createTextNode(code));
        document.body.appendChild(this.aptrinsicScript);
      } catch (e) {
        this.aptrinsicScript.text = code;
        document.body.appendChild(this.aptrinsicScript);
      }
    }
    if (window[aptrinsic]) {
      const userFields = user;
      const accountFields = account;
      window[aptrinsic]('identify', userFields, accountFields);
    }
  }
}
