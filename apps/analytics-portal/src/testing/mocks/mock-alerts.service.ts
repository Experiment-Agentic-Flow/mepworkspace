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

import { Injectable } from '@angular/core';
import { GetAlertViewModel } from 'apps/analytics-portal/src/app/models/get-alert-view-model';
import { ResponseModel } from 'apps/analytics-portal/src/app/models/responses/response-model';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MockAlertsService {

  constructor() { }

  public getAlerts() {
    const body = new ResponseModel<GetAlertViewModel[]>();
    body.data = [];
    return of({});
  }

  public createAlert(): Observable<string> {
    return of('');
  }
  public deleteAlert(): Observable<string> {
    return of('');
  }

  public editAlert(): Observable<string> {
    return of('');
  }
}
