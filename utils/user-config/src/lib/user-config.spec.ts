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
          region: 'testRegion',
          resultBoundObjectName: 'testBoundObject',
          uILanguage: 'testLanguage',
          trimbleID: 'testTrimbleID',
          category: 'category'
        },
        'testToken',
        'testRegion',
        'testBoundObject',
        'testLanguage',
        'testTrimbleID',
        'category',
        'inputObject'
      ],
      [
        null,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        'inputObject'
      ],
      [
        {},
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        'inputObject'
      ],
      [
        {},
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        'wrongInputObjectName'
      ]
    )
    .it(
      'Set parameters',
      (
        inputObject,
        accessToken,
        region,
        resultObject,
        language,
        trimbleId,
        category,
        inputObjectName
      ) => {
        const params = new URL('http://test.com/');
        window[inputObjectName] = inputObject;
        if (inputObjectName !== 'wrongInputObjectName') {
          params.searchParams.set('input_object_name', inputObjectName);
        }
        const resultObjectName = UserConfig.setBoundObject(params);

        expect(UserConfig.AccessToken).toBe(accessToken);
        expect(UserConfig.Region).toBe(region);
        expect(UserConfig.ResultBoundObjectName).toBe(resultObject);
        expect(UserConfig.Language).toBe(language);
        expect(UserConfig.TrimbleIdForEdit).toBe(trimbleId);
        expect(UserConfig.Category).toBe(category);
        expect(resultObjectName).toBe(resultObject);
      }
    );
  using
    .cases(
      ['', undefined],
      ['Pump', 'pump'],
      ['Valve', 'valve'],
      ['Fittings', 'fittings'],
      ['Flowpath', 'flowpath']
    )
    .it('Set category from URL', (category, expectedCategory) => {
      const params = new URL(`http://test.com/?category=${category}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.Category).toEqual(expectedCategory);
    });
  using
    .cases(['testTrimbleId', 'testTrimbleId'], ['', undefined])
    .it('Set e2eTrimbleId from URL', (e2eTrimbleId, expectedTrimbleId) => {
      const params = new URL(`http://test.com/?e2eTrimbleID=${e2eTrimbleId}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.TrimbleIdForEdit).toEqual(expectedTrimbleId);
    });
});
