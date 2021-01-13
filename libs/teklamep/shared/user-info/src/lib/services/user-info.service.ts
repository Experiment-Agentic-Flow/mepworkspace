/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { UserDetails, IUserInfo } from '../models/user-details.models';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

@Injectable({
  providedIn: 'root'
})
export class UserInfoService {
  private readonly identityUrl: string;

  constructor(private readonly httpClient: HttpClient, @Inject('trimbleIdentityUrl') trimbleIdentityUrl: string) {
    this.identityUrl = trimbleIdentityUrl;
  }

  getUserInfo(): Observable<UserDetails> {
    return this.httpClient.get<IUserInfo>(this.identityUrl).pipe(map(userInfo => this.convertToUserDetails(userInfo)));
  }

  private convertToUserDetails(userInfo: IUserInfo): UserDetails {
    if (userInfo === undefined) {
      return undefined;
    }
    const date = new Date(userInfo.userCreateTimeStamp);

    return {
      country: userInfo.address.country,
      id: userInfo.uuid,
      firstName: userInfo.given_name,
      lastName: userInfo.family_name,
      email: userInfo.email,
      signUpDate: date.getTime()
    };
  }
}
