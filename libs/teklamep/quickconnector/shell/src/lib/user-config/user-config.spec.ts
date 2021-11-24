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
          useTopazV3: true
        },
        'testToken',
        'testBoundObject',
        'env',
        'access-token',
        'json',
        'inputObject',
        true
      ],
      [null, 'access-token', undefined, 'e2e-testing', 'access-token', '{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"072ae59a-81d4-4c4a-be9f-d44b4da0771f.0","PropertySet":{"direction":{"X":-1.0,"Y":0.0,"Z":0.0},"origin":{"X":21103.863382107134,"Y":30311.493230646873,"Z":0.0},"diameter":168.3,"connectionType":1,"connectorType":1,"systemType":""}}],"Id":"072ae59a-81d4-4c4a-be9f-d44b4da0771f","PropertySet":{"category":9,"trimbleId":"9ab2f733-0ad0-4178-ade5-ecb8126788ab","pipeLength":950.0,"isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"01ce58ea-1c23-4dbb-b420-f293efa1b3a3.1","PropertySet":{"direction":{"X":1.0,"Y":0.0,"Z":0.0},"origin":{"X":21059.606046562691,"Y":30311.493230646873,"Z":0.0},"diameter":114.3,"connectionType":1,"connectorType":1,"systemType":""}}],"Id":"01ce58ea-1c23-4dbb-b420-f293efa1b3a3","PropertySet":{"category":9,"trimbleId":"84a309eb-65c1-44a7-92df-0987c4ea89fb","pipeLength":1900.0,"isInputElement":true}}],"Id":"992c5727-c39e-461a-9c93-269f672c9758","PropertySet":{"productLines":["39a9f6b8-6e0b-47a2-adf8-54da0a038ad9","39a9f6b8-6e0b-47a2-adf8-54da0a038ad9"],"intersectionPoint":{"X":21081.734714334911,"Y":30311.493230646873,"Z":0.0}}}', 'inputObject', false],
      [null, 'access-token', undefined, 'e2e-testing-no-solutions', 'access-token','{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"d9a732fc-3fe9-4136-a0cf-7edcaffb00ee.1","PropertySet":{"direction":{"X":-1.0,"Y":6.1230317691118863E-17,"Z":6.123233995736766E-17},"origin":{"X":11700.963109289465,"Y":7185.6560783378227,"Z":-3.637978807091713E-12},"diameter":32.0,"connectionType":15,"connectorType":1,"systemType":""}}],"Id":"d9a732fc-3fe9-4136-a0cf-7edcaffb00ee","PropertySet":{"category":1,"trimbleId":"e2b098d5-798c-4c42-b191-7c37109ba430","isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"4c1b879f-da4c-4182-b4c2-f284b05ba35a.1","PropertySet":{"direction":{"X":1.0,"Y":0.0,"Z":6.123233995736766E-17},"origin":{"X":11700.963109289465,"Y":7185.6560783378227,"Z":-3.637978807091713E-12},"diameter":28.0,"connectionType":13,"connectorType":1,"systemType":""}}],"Id":"4c1b879f-da4c-4182-b4c2-f284b05ba35a","PropertySet":{"category":9,"trimbleId":"c43ed110-dad6-489c-8326-b07b2d476655","pipeLength":249.17127752469241,"isInputElement":true}}],"Id":"8a080506-2250-492d-b5a7-8b8d7c208a15","PropertySet":{"productLines":["aaff56db-106d-4449-9b97-4131d94db27c","aaff56db-106d-4449-9b97-4131d94db27c"],"intersectionPoint":{"X":11700.963109289465,"Y":7185.6560783378227,"Z":-3.637978807091713E-12}}}', 'inputObject', false],
      [null, 'access-token', undefined, 'e2e-testing', 'access-token','{"$id":"1","Elements":[{"$id":"2","Connectors":[{"$id":"3","ConnectionIds":[],"Id":"76a4474c-a1e9-4a73-8ba4-40278fbedb9d","PropertySet":{"diameter":52,"systemType":"systemType","connectionType":13,"direction":{"X":0,"Y":1,"Z":0},"origin":{"X":500,"Y":0,"Z":0}}}],"Id":"2b3d01a4-9f4b-4288-a39c-e4cdfdb11aa5","PropertySet":{"category":9,"pipeLength":500,"isInputElement":true}},{"$id":"4","Connectors":[{"$id":"5","ConnectionIds":[],"Id":"b7702cdc-90c9-41e6-8172-2b90e7638fa5","PropertySet":{"diameter":52,"connectionType":13,"systemType":"systemType","direction":{"X":1,"Y":0,"Z":0},"origin":{"X":500,"Y":0,"Z":0}}}],"Id":"8af889be-4273-4c79-b7bf-c65e369af028","PropertySet":{"category":9,"pipeLength":400,"isInputElement":true}}],"Id":"ef7402ad-1243-4e86-bcb7-d9052dacfbf9","PropertySet":{"intersectionPoint":{"X":500,"Y":0,"Z":0},"productLines":["Copper"]}}', 'inputObject', true],
      [null, 'undefined', undefined, undefined, undefined, undefined, 'inputObject', true],
      [{}, undefined, undefined, undefined, undefined, undefined, 'inputObject', false],
      [{}, 'undefined', undefined, undefined, undefined, undefined, 'wrongInputObjectName', false]
    )
    .it(
      'Set parameters',
      (
        inputObject,
        accessToken,
        resultObject,
        environment,
        e2etoken,
        json,
        inputObjectName,
        useTopazV3
      ) => {
        const params = new URL('http://test.com/');
        window[inputObjectName] = inputObject;
        if (inputObjectName !== 'wrongInputObjectName') {
          params.searchParams.set('input_object_name', inputObjectName);
        }
        params.searchParams.set('useTopazV3', useTopazV3);
        params.searchParams.set('environment', environment);
        params.searchParams.set('e2etoken', e2etoken);
        const resultObjectName = UserConfig.setBoundObject(params);

        expect(UserConfig.GetAccessToken).toBe(accessToken);
        expect(UserConfig.GetResultBoundObjectName).toBe(resultObject);
        expect(UserConfig.GetDtoNodeJson).toBe(json);
        expect(UserConfig.UseTopazV3).toBe(useTopazV3);
        expect(resultObjectName).toBe(resultObject);
      }
    );
});
