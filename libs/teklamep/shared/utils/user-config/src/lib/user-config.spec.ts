/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { using } from 'jasmine-test-cases';
import { TestBed } from '@angular/core/testing';
import { OpenMode, Discipline, UserConfig } from './user-config';

let userConfig: any;

describe('UserConfig', () => {
  beforeEach(() => {
    userConfig = TestBed.configureTestingModule({
      providers: [UserConfig],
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
          openMode: 'testOpenMode',
          discipline: 'testDiscipline',
        },
        'testToken',
        'testBoundObject',
        'testTrimbleID',
        'testopenmode',
        'testdiscipline',
        'inputObject',
        true,
      ],
      [
        null,
        undefined,
        undefined,
        undefined,
        OpenMode.ForFlowpaths,
        Discipline.Piping.toLocaleLowerCase(),
        'inputObject',
        false,
      ],
      [
        {},
        undefined,
        undefined,
        undefined,
        OpenMode.ForFlowpaths,
        Discipline.Piping.toLocaleLowerCase(),
        'inputObject',
        false,
      ],
      [
        {},
        undefined,
        undefined,
        undefined,
        OpenMode.ForFlowpaths,
        Discipline.Piping.toLocaleLowerCase(),
        'wrongInputObjectName',
        false,
      ]
    )
    .it(
      'Set parameters',
      (inputObject, accessToken, resultObject, trimbleId, openMode, discipline, inputObjectName, isDisciplineGiven) => {
        const params = new URL('http://test.com/');
        window[inputObjectName] = inputObject;
        params.searchParams.set('input_object_name', inputObjectName);

        const resultObjectName = UserConfig.setBoundObject(params);

        expect(UserConfig.InputObjectName).toEqual(inputObjectName);

        expect(UserConfig.AccessToken).toBe(accessToken);
        expect(UserConfig.ResultBoundObjectName).toBe(resultObject);
        expect(UserConfig.TrimbleIdForEdit).toBe(trimbleId);
        expect(UserConfig.OpenMode).toBe(openMode);
        expect(UserConfig.Discipline).toBe(discipline);
        expect(UserConfig.ResultBoundObjectName).toBe(resultObject);
        expect(UserConfig.IsDisciplineGiven).toBe(isDisciplineGiven);
        expect(resultObjectName).toBe(resultObject);

        expect(UserConfig.StringEmpty).toEqual('');
      }
    );
  using
    .cases(
      ['', OpenMode.ForFlowpaths],
      [OpenMode.ForPumps, OpenMode.ForPumps],
      [OpenMode.ForValves, OpenMode.ForValves],
      [OpenMode.ForFittings, OpenMode.ForFittings],
      [OpenMode.ForFlowpaths, OpenMode.ForFlowpaths],
      [OpenMode.ForEquipment, OpenMode.ForEquipment]
    )
    .it('Set open mode from URL', (openMode, expectedOpenMode) => {
      const params = new URL(`http://test.com/?openmode=${openMode}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.OpenMode).toEqual(expectedOpenMode);
    });

  using
    .cases(
      ['', Discipline.Piping.toLocaleLowerCase()],
      ['Piping', Discipline.Piping.toLowerCase()],
      ['Ventilation', Discipline.Ventilation.toLowerCase()]
    )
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
