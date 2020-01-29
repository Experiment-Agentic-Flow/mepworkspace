/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { GainsightUser, GainsightAccount } from '@contentselectorworkspacenew/shared/gainsight';

@Injectable({
    providedIn: 'root'
})
export class IdentifyService {

    /**
     * Setups aptrinsic
     */
    setupAptrinsic(user: GainsightUser, account: GainsightAccount) {
        const aptrinsic = 'aptrinsic';
        if (window[aptrinsic]) {
            const userFields = user;
            const accountFields = account;
            window[aptrinsic]('identify', userFields, accountFields);
        }
    }
}
