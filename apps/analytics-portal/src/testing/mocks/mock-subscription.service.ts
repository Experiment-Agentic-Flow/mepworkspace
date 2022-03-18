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

import { HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { SubscriptionModel } from 'src/app/models/subscription-model';
import { UserViewModel } from 'src/app/models/user-view-model';
import { MockFactory } from '../mock-factory';

@Injectable({
    providedIn: 'root'
})
export class MockSubscriptionService {

    constructor() { }

    public getSubscriptions(userId) {
        const testSubscriptionModel: SubscriptionModel = new SubscriptionModel();
        testSubscriptionModel.userId = '1';
        testSubscriptionModel.appId = '1';
        testSubscriptionModel.notificationId = '1';
        testSubscriptionModel.isSubscribed = true;
        testSubscriptionModel.frequency = 'daily';
        testSubscriptionModel.notificationName = 'test';
        return Promise.resolve([testSubscriptionModel]);
    }
    public setSubscriptions() {
        return of(new HttpResponse());
    }
}
