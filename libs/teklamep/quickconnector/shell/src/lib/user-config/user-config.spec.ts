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
      providers: [UserConfig],
    }).inject(UserConfig);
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
          dtoNodeJson: 'json',
          consent: 'true',
        },
        'testToken',
        'testBoundObject',
        'env',
        'access-token',
        'true',
        'json',
        'inputObject',
      ],
      [
        null,
        'access-token',
        undefined,
        'e2e-testing-no-solutions',
        'access-token',
        'false',
        '[{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"6421b228-f043-43bd-bb1a-ff98dd1b1634.0","PropertySet":{"direction":{"X":0.63676843814440742,"Y":0.77105509283262774,"Z":6.12323399573677E-17},"upDirection":{"X":0,"Y":0.0,"Z":1.0},"origin":{"X":0.0,"Y":0.0,"Z":0.0},"diameter":22.0,"shape":"Round","connectionType":13,"systemType":""}}],"Id":"6421b228-f043-43bd-bb1a-ff98dd1b1634","PropertySet":{"category":9,"trimbleId":"e13ec345-2487-4bea-ba7f-09776c216ae0","pipeLength":1150.0000000000007,"isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"e187d0f0-29aa-43be-b1b0-6ee5891383b9.0","PropertySet":{"direction":{"X":-1.0,"Y":0.0,"Z":6.12323399573677E-17},"upDirection":{"X":0,"Y":0.0,"Z":1.0},"origin":{"X":37.484350896160322,"Y":8.8062097884776449,"Z":0.0},"diameter":22.0,"shape":"Round","connectionType":13,"systemType":""}}],"Id":"e187d0f0-29aa-43be-b1b0-6ee5891383b9","PropertySet":{"category":9,"trimbleId":"e13ec345-2487-4bea-ba7f-09776c216ae0","pipeLength":4574.0,"isInputElement":true}}],"Id":"894adfe6-60c6-4a8c-8f68-b5a7159029b5","PropertySet":{"productLines":["Copper","Copper"],"tradeDisciplines":["Piping"],"intersectionPoint":{"X":7.2725237212046032,"Y":8.8062097884776449,"Z":6.9933372662517553E-16}}}]',
        'inputObject',
      ],
      [
        null,
        'access-token',
        undefined,
        'e2e-testing',
        'access-token',
        'false',
        '[{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"76a4474c-a1e9-4a73-8ba4-40278fbedb9d","PropertySet":{"shape":"Round","diameter":52,"innerDiameter":52,"systemType":"systemType","connectionType":13,"direction":{"X":0,"Y":1,"Z":0},"upDirection":{"X":0,"Y":0,"Z":0},"origin":{"X":500,"Y":0,"Z":0}}}],"Id":"2b3d01a4-9f4b-4288-a39c-e4cdfdb11aa5","PropertySet":{"category":9,"pipeLength":500,"tradeDisciplines":"Piping","isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"b7702cdc-90c9-41e6-8172-2b90e7638fa5","PropertySet":{"shape":"Round","diameter":52,"innerDiameter":52,"connectionType":13,"systemType":"systemType","direction":{"X":1,"Y":0,"Z":0},"upDirection":{"X":0,"Y":0,"Z":0},"origin":{"X":500,"Y":0,"Z":0}}}],"Id":"8af889be-4273-4c79-b7bf-c65e369af028","PropertySet":{"category":9,"pipeLength":400,"tradeDisciplines":"Piping","isInputElement":true}}],"Id":"ef7402ad-1243-4e86-bcb7-d9052dacfbf9","PropertySet":{"intersectionPoint":{"X":500,"Y":0,"Z":0},"productLines":["Copper"],"tradeDisciplines":["Piping"]}}]',
        'inputObject',
      ],
      [null, 'undefined', undefined, undefined, undefined, 'false', undefined, 'inputObject'],
      [{}, undefined, undefined, undefined, undefined, '', undefined, 'inputObject'],
      [{}, 'undefined', undefined, undefined, undefined, 'false', undefined, 'wrongInputObjectName']
    )
    .it(
      'Set parameters',
      (inputObject, accessToken, resultObject, environment, e2etoken, consent, json, inputObjectName) => {
        const params = new URL('http://test.com/');
        window[inputObjectName] = inputObject;
        if (inputObjectName !== 'wrongInputObjectName') {
          params.searchParams.set('input_object_name', inputObjectName);
        }
        params.searchParams.set('environment', environment);
        params.searchParams.set('e2etoken', e2etoken);
        const resultObjectName = UserConfig.setBoundObject(params);

        expect(UserConfig.GetAccessToken).toBe(accessToken);
        expect(UserConfig.GetResultBoundObjectName).toBe(resultObject);
        expect(UserConfig.GetDtoNodeJson).toBe(json);
        expect(UserConfig.Consent).toBe(consent);
        expect(resultObjectName).toBe(resultObject);
      }
    );
});
