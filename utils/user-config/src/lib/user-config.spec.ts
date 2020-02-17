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
        params.searchParams.set('input_object_name', inputObjectName);

        const resultObjectName = UserConfig.setBoundObject(params);

        expect(UserConfig.InputObjectName).toEqual(inputObjectName);

        expect(UserConfig.AccessToken).toBe(accessToken);
        expect(UserConfig.Region).toBe(region);
        expect(UserConfig.Language).toBe(language);
        expect(UserConfig.TrimbleIdForEdit).toBe(trimbleId);
        expect(UserConfig.Category).toBe(category);
        expect(UserConfig.ResultBoundObjectName).toBe(resultObject);
        expect(resultObjectName).toBe(resultObject);

        expect(UserConfig.StringEmpty).toEqual('');
        expect(UserConfig.PipesCategory).toEqual('flowpath');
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
});
