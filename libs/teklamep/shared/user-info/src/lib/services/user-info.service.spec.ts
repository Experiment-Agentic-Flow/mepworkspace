/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import { UserInfoService } from './user-info.service';
import { UserDetails, IUserInfo } from '../models/user-details.models';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { HttpClientModule } from '@angular/common/http';
import { TeklamepSharedUserInfoModule } from '../teklamep-shared-user-info.module';
import { hot } from '@nrwl/angular/testing';

describe('UserInfoService', () => {
  let service: UserInfoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [TeklamepSharedUserInfoModule, { provide: 'trimbleIdentityUrl', useValue: 'fakeUrl' }],
    });
    service = TestBed.inject(UserInfoService);
  });

  afterEach(() => TestBed.resetTestingModule());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getUserInfo', () => {
    const testUserDetails: IUserInfo = {
      sub: 'uuid',
      email: 'test@mail.com',
      family_name: 'testFamalyName',
      given_name: 'test',
      locale: 'en',
    };
    spyOn((service as any).httpClient, 'get').and.returnValue(of(testUserDetails));

    expect(service.getUserInfo()).toBeObservable(
      hot('(a|)', {
        a: (service as any).convertToUserDetails(testUserDetails),
      })
    );
  });

  using
    .cases(
      [undefined, null],
      [
        {
          sub: 'uuid',
          email: 'test@mail.com',
          family_name: 'testFamalyName',
          given_name: 'test',
          locale: 'en',
        },
        {
          email: 'test@mail.com',
          firstName: 'test',
          id: 'uuid',
          lastName: 'testFamalyName',
          localization: 'en',
        },
      ]
    )
    .it('convertToUserDetails', (userInfo, expectedResult) => {
      const result: UserDetails = (service as any).convertToUserDetails(userInfo);

      expect(result).toEqual(expectedResult);
    });
});
