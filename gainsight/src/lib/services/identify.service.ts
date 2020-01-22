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
    setupAptrinsic() {
        const aptrinsic = 'aptrinsic';
        if (window[aptrinsic]) {
            const userFields = this.getUserAuth();
            const accountFields = this.getAccount();
            window[aptrinsic]('identify', userFields, accountFields);
        }
    }

    /**
     * Gets user auth
     * @returns default user auth
     */
    private getUserAuth(): GainsightUser {
        const userFields: GainsightUser = {
            // Required for logged in app users
            id: 'unique-user-id',
            email: 'userEmail@address.com',
            firstName: 'John',
            lastName: 'Smith',
            // unix time in ms
            signUpDate: 1522697426479,
        };
        return userFields;
    }

    /**
     * Gets account
     * @returns default account
     */
    private getAccount(): GainsightAccount {
        const accountFields: GainsightAccount = {
            id: 'ES', // Required
            name: 'Element Selector',
            Program: 'Platinum' // flat custom attributes
        };
        return accountFields;
    }
}
