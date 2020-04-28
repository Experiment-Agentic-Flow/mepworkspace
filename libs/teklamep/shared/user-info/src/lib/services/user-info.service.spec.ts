/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import { UserInfoService } from './user-info.service';
import { UserDetails, IUserInfo } from '../models/user-details.models';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { HttpClientModule } from '@angular/common/http';
import { SharedUserInfoModule } from '../shared-user-info.module';
import { hot } from '@nrwl/nx/testing';

describe('UserInfoService', () => {
  let service: UserInfoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [
        SharedUserInfoModule,
        { provide: 'trimbleIdentityUrl', useValue: 'fakeUrl' }
      ]
    });
    service = TestBed.get(UserInfoService);
  });

  afterEach(() => TestBed.resetTestingModule());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getUserInfo', () => {
    const testUserDetails: IUserInfo = {
      uuid: 'uuid',
      email: 'test@mail.com',
      family_name: 'testFamalyName',
      given_name: 'test',
      userCreateTimeStamp: new Date(Date.now()),
      address: { country: 'testCountry' }
    };
    spyOn((service as any).httpClient, 'get').and.returnValue(
      of(testUserDetails)
    );

    expect(service.getUserInfo()).toBeObservable(
      hot('(a|)', {
        a: (service as any).convertToUserDetails(testUserDetails)
      })
    );
  });

  using
    .cases(
      [undefined, undefined],
      [
        {
          uuid: 'uuid',
          email: 'test@mail.com',
          family_name: 'testFamalyName',
          given_name: 'test',
          userCreateTimeStamp: new Date(1234567890000),
          address: { country: 'testCountry' }
        },
        {
          country: 'testCountry',
          email: 'test@mail.com',
          firstName: 'test',
          id: 'uuid',
          lastName: 'testFamalyName',
          signUpDate: 1234567890000
        }
      ]
    )
    .it('convertToUserDetails', (userInfo, expectedResult) => {
      const result: UserDetails = (service as any).convertToUserDetails(
        userInfo
      );

      expect(result).toEqual(expectedResult);
    });
});
