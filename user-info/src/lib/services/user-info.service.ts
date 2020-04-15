/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { UserDetails, IUserInfo } from '../models/user-details.models';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';

@Injectable({
  providedIn: 'root'
})
export class UserInfoService {
  private identityUrl: string;

  constructor(
    private readonly httpClient: HttpClient,
    @Inject('trimbleIdentityUrl') trimbleIdentityUrl: string
  ) {
    this.identityUrl = trimbleIdentityUrl;
  }

  getUserInfo(): Observable<UserDetails> {
    return this.httpClient
      .get<IUserInfo>(this.identityUrl, {
        headers: new HttpHeaders({
          Authorization: `Bearer ${UserConfig.AccessToken}`
        })
      })
      .pipe(map(userInfo => this.convertToUserDetails(userInfo)));
  }

  private convertToUserDetails(userInfo: IUserInfo) {
    if (userInfo === undefined) {
      return;
    }
    const date = new Date(userInfo.userCreateTimeStamp);

    const userDetails: UserDetails = {
      country: userInfo.address.country,
      id: userInfo.uuid,
      firstName: userInfo.given_name,
      lastName: userInfo.family_name,
      email: userInfo.email,
      signUpDate: date.getTime()
    };
    return userDetails;
  }
}
