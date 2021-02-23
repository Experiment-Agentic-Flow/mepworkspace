/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { using } from 'jasmine-test-cases';
import { TestBed } from '@angular/core/testing';

import { UserConfig } from './user-config';

let userConfig: any;

describe('UserConfig', () => {
  beforeEach(() => {
    userConfig = TestBed.configureTestingModule({
      providers: [UserConfig]
    }).get(UserConfig);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('Create provider', () => {
    expect(userConfig).toBeDefined();
  });

  using
    .cases(
      [
        {
          accessToken: 'testToken',
          resultBoundObjectName: 'testBoundObject',
          environment: 'e2e-testing',
          dtoNodeJson: 'json'
        },
        'testToken',
        'testBoundObject',
        'e2e-testing',
        'json',
        'inputObject'
      ],
      [null, undefined, undefined, undefined, undefined, 'inputObject'],
      [{}, undefined, undefined, undefined, undefined, 'inputObject'],
      [{}, undefined, undefined, undefined, undefined, 'wrongInputObjectName']
    )
    .it(
      'Set parameters',
      (
        inputObject,
        accessToken,
        resultObject,
        environment,
        json,
        inputObjectName
      ) => {
        const params = new URL('http://test.com/');
        window[inputObjectName] = inputObject;
        if (inputObjectName !== 'wrongInputObjectName') {
          params.searchParams.set('input_object_name', inputObjectName);
        }
        const resultObjectName = UserConfig.setBoundObject(params);

        expect(UserConfig.GetAccessToken).toBe(accessToken);
        expect(UserConfig.GetResultBoundObjectName).toBe(resultObject);
        expect(resultObjectName).toBe(resultObject);
      }
    );
});
