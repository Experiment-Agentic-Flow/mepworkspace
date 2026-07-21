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
import { Observable, of } from 'rxjs';
import { UserInformationModel } from '../../../src/app/models/user-information-model';
import { UserInformationWrapper } from '../../../src/app/models/user-information-wrapper';
import { UserViewModel } from '../../../src/app/models/user-view-model';
import { CustomClaim } from '../../app/models/requests/custom-claim';
import { AuthorizationSession } from '../../app/models/responses/authorization-session';
import { MockFactory } from '../mock-factory';

@Injectable({
  providedIn: 'root',
})
export class MockUserService {
  public baseUrl = `mock.userservice.url/User`;

  constructor() {}

  public postUserViewModel(userViewModel: UserViewModel): Observable<UserViewModel> {
    return of(userViewModel);
  }

  public putUserViewModel(userViewModel: UserViewModel): Observable<UserViewModel> {
    return of(userViewModel);
  }

  public getUserBookmark(): Observable<string> {
    return of('mockBookmark');
  }

  public getUserProfile(): Observable<UserViewModel> {
    return of(MockFactory.getMockUserManufacturer());
  }

  public putUserBookmark(): Observable<number> {
    return of(1);
  }

  public updateUserInformation(user: UserInformationWrapper) {
    const userObj = new UserInformationWrapper();
    userObj.data = [];
    userObj.data.push(new UserInformationModel('mockJobTitle', 'mockPhoneNumber'));
    return of(userObj);
  }

  public postUpdateLoginCount(appId: string): Observable<string> {
    return of('');
  }

  public postUpdateTerms(appId: string, tosAccepted: boolean, tosVersion: string): Observable<string> {
    return of('');
  }

  public addClaim(claims: CustomClaim[]): Observable<AuthorizationSession> {
    const ret = {} as AuthorizationSession;
    return of(ret);
  }
}
