/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { UserConfig } from './user-config';
import { Params } from '@angular/router';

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

  it('Get Parameter By Name', () => {
    window.location.hash = 'access_token=bearer';

    const bearer = (UserConfig as any).getParameterByName('access_token');

    expect(bearer).toBe('bearer');
  });

  it('Set parameters, empty list', () => {
    const params: Params = [];
    spyOn(UserConfig as any, 'getParameterByName').and.returnValues('bearer');
    UserConfig.setParameters(params);
    expect((UserConfig as any).getParameterByName).toHaveBeenCalledTimes(1);
    expect(UserConfig.trimbleId).toEqual(UserConfig.stringEmpty);
    expect(UserConfig.region).toEqual(UserConfig.stringEmpty);
    expect(UserConfig.category).toEqual(UserConfig.stringEmpty);
    expect(UserConfig.accessToken).toEqual('bearer');
    expect(UserConfig.language).toEqual(UserConfig.stringEmpty);
    expect(UserConfig.systemTypes).toBeDefined();
  });

  it('Set parameters', () => {
    spyOn(UserConfig as any, 'getParameterByName').and.returnValues('test');
    const params = {
      trimble_id: 'test_trimble',
      system_types: 'test_system_type1,test_system_type2',
      access_token: 'test',
      category: 'TEST_CATEGORY',
      region: 'test_region',
      username: 'test_user_name',
      language: 'test_language',
      service_address: 'http/test'
    };

    UserConfig.setParameters(params);
    expect((UserConfig as any).getParameterByName).toHaveBeenCalledTimes(1);
    expect(UserConfig.trimbleId).toEqual(params.trimble_id);
    expect(UserConfig.systemTypes).toEqual([
      'test_system_type1',
      'test_system_type2'
    ]);
    expect(UserConfig.category).toEqual(params.category);
    expect(UserConfig.region).toEqual(params.region);
    expect(UserConfig.language).toEqual('test_language');
    expect(UserConfig.accessToken).toEqual('test');
  });
});
