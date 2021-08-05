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
          trimbleID: 'testTrimbleID',
          category: 'category',
          discipline: 'discipline'
        },
        'testToken',
        'testBoundObject',
        'testTrimbleID',
        'category',
        'discipline',
        'inputObject'
      ],
      [null, undefined, undefined, undefined, undefined, undefined, 'inputObject'],
      [{}, undefined, undefined, undefined, undefined, undefined, 'inputObject'],
      [{}, undefined, undefined, undefined, undefined, undefined, 'wrongInputObjectName']
    )
    .it('Set parameters', (inputObject, accessToken, resultObject, trimbleId, category, discipline, inputObjectName) => {
      const params = new URL('http://test.com/');
      window[inputObjectName] = inputObject;
      params.searchParams.set('input_object_name', inputObjectName);

      const resultObjectName = UserConfig.setBoundObject(params);

      expect(UserConfig.InputObjectName).toEqual(inputObjectName);

      expect(UserConfig.AccessToken).toBe(accessToken);
      expect(UserConfig.ResultBoundObjectName).toBe(resultObject);
      expect(UserConfig.TrimbleIdForEdit).toBe(trimbleId);
      expect(UserConfig.Category).toBe(category);
      expect(UserConfig.Discipline).toBe(discipline);
      expect(UserConfig.ResultBoundObjectName).toBe(resultObject);
      expect(resultObjectName).toBe(resultObject);

      expect(UserConfig.StringEmpty).toEqual('');
      expect(UserConfig.PipesCategory).toEqual('flowpath');
      expect(UserConfig.DuctsCategory).toEqual('flowpathrect');
      expect(UserConfig.PipeDiscipline).toEqual('Piping');

    });
  using
    .cases(['', undefined], ['Pump', 'pump'], ['Valve', 'valve'], ['Fittings', 'fittings'], ['Flowpath', 'flowpath'])
    .it('Set category from URL', (category, expectedCategory) => {
      const params = new URL(`http://test.com/?category=${category}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.Category).toEqual(expectedCategory);
    });

  using
    .cases(['', undefined], ['Piping', 'piping'], ['Ventilation', 'ventilation'])
    .it('Set discipline from URL', (discipline, expectedDiscipline) => {
      const params = new URL(`http://test.com/?discipline=${discipline}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.Discipline).toEqual(expectedDiscipline);
    });

  using
    .cases(['testTrimbleId', 'testTrimbleId'], ['', undefined])
    .it('Set e2eTrimbleId from URL', (e2eTrimbleId, expectedTrimbleId) => {
      const params = new URL(`http://test.com/?e2etrimbleid=${e2eTrimbleId}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.TrimbleIdForEdit).toEqual(expectedTrimbleId);
    });

  using
    .cases(['testAccessToken', 'testAccessToken'], ['', undefined])
    .it('Set e2etoken from URL', (e2eAccessToken, expectedAccessToken) => {
      const params = new URL(`http://test.com/?e2etoken=${e2eAccessToken}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.AccessToken).toEqual(expectedAccessToken);
    });
});
