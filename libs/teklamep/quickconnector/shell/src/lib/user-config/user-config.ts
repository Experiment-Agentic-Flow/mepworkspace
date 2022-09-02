/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

@Injectable()
export class UserConfig {
  private static stringEmpty = '';
  private static inputObjectName = UserConfig.stringEmpty;
  private static accessToken = UserConfig.stringEmpty;
  private static environment = UserConfig.stringEmpty;
  private static consent = UserConfig.stringEmpty;
  private static resultBoundObjectName: string;
  private static dtoNodeJson: string;
  private static e2etoken: string;

  static get GetAccessToken() {
    return UserConfig.accessToken;
  }

  static get GetDtoNodeJson() {
    return UserConfig.dtoNodeJson;
  }

  static get GetResultBoundObjectName() {
    return UserConfig.resultBoundObjectName;
  }

  static get Consent(): string {
    return UserConfig.consent;
  }

  static setBoundObject(params: URL): string {
    const inputObjectParameter = 'input_object_name';
    const accessTokenWPF = 'accessToken';
    const resultBoundObjectNameWPF = 'resultBoundObjectName';
    const consentWPF = 'consent';
    const dtoNodeJson = 'dtoNodeJson';
    const environment = 'environment';
    const e2etoken = 'e2etoken';

    // const moreSolutionsNodeTopazV3 = '{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"5a37a7dd-0b77-459f-bec4-e45195d6831b.0","PropertySet": {"direction": {"X":1.0,"Y": 1.2246063538223773e-16,"Z": 6.12323399573677e-17},"origin": {"X": 0.0,"Y": 0.0,"Z":0.0},"diameter": 28.0,"shape":"Round","connectionType": 13,"systemType":""}}],"Id":"5a37a7dd-0b77-459f-bec4-e45195d6831b","PropertySet":{"category":9,"trimbleId":"12ef749d-cc9e-4669-b417-5619e5bafe74","pipeLength":307.0,"isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"36db1279-fd3d-46d3-8c66-018ee81aa362.0","PropertySet": {"direction":{"X":-6.123031769111886e-17,"Y":-1.0,"Z": 6.12323399573677e-17},"origin":{"X": 60.0,"Y": 16.0,"Z":0.0},"diameter":18.0,"shape":"Round","connectionType":13,"systemType":""}}],"Id":"36db1279-fd3d-46d3-8c66-018ee81aa362","PropertySet":{"category":9,"trimbleId":"837f5429-9772-4ca8-b647-3af8798474a6","pipeLength":362.99999999999548,"isInputElement":true}},{"Connectors":[{"$id":"3","ConnectionIds":[],"Id":"1d853335-c16a-42a7-b80b-14379a93d7f0.0","PropertySet":{"direction":{"X":-6.123031769111886e-17,"Y":1.0,"Z":6.12323399573677e-17},"origin":{"X":60.0,"Y":-16.0,"Z":0.0},"diameter":18.0,"shape":"Round","connectionType": 13,"systemType":""}}],"Id":"1d853335-c16a-42a7-b80b-14379a93d7f0","PropertySet":{"category":9,"trimbleId":"837f5429-9772-4ca8-b647-3af8798474a6","pipeLength":363.00000000000457,"isInputElement":true}}],"Id":"a1f56b31-ba4d-4517-bacd-f9114865bf9b","PropertySet":{"productLines": ["SANHA Therm","SANHA Therm","SANHA Therm"],"intersectionPoint":{"X":60.0,"Y":7.347638122934264e-15,"Z":3.6739403974420619e-15}}}';

    const nodeTopazV3 =
      '{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"76a4474c-a1e9-4a73-8ba4-40278fbedb9d","PropertySet":{"shape":"Round","diameter":52,"innerDiameter":52.0,"systemType":"systemType","connectionType":13,"direction":{"X":0,"Y":1,"Z":0},"origin":{"X":500,"Y":0,"Z":0}}}],"Id":"2b3d01a4-9f4b-4288-a39c-e4cdfdb11aa5","PropertySet":{"category":9,"pipeLength":500,"tradeDisciplines":"Piping","isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"b7702cdc-90c9-41e6-8172-2b90e7638fa5","PropertySet":{"shape":"Round","diameter":52,"innerDiameter":52.0,"connectionType":13,"systemType":"systemType","direction":{"X":1,"Y":0,"Z":0},"origin":{"X":500,"Y":0,"Z":0}}}],"Id":"8af889be-4273-4c79-b7bf-c65e369af028","PropertySet":{"category":9,"pipeLength":400,"tradeDisciplines":"Piping","isInputElement":true}}],"Id":"ef7402ad-1243-4e86-bcb7-d9052dacfbf9","PropertySet":{"intersectionPoint":{"X":500,"Y":0,"Z":0},"productLines":["Copper"]}}';
    const nodeNoSolutionV3 =
      '{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"6421b228-f043-43bd-bb1a-ff98dd1b1634.0","PropertySet":{"direction":{"X":0.63676843814440742,"Y":0.77105509283262774,"Z":6.12323399573677E-17},"origin":{"X":0.0,"Y":0.0,"Z":0.0},"diameter":22.0,"shape":"Round","connectionType":13,"systemType":""}}],"Id":"6421b228-f043-43bd-bb1a-ff98dd1b1634","PropertySet":{"category":9,"trimbleId":"e13ec345-2487-4bea-ba7f-09776c216ae0","pipeLength":1150.0000000000007,"isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"e187d0f0-29aa-43be-b1b0-6ee5891383b9.0","PropertySet":{"direction":{"X":-1.0,"Y":0.0,"Z":6.12323399573677E-17},"origin":{"X":37.484350896160322,"Y":8.8062097884776449,"Z":0.0},"diameter":22.0,"shape":"Round","connectionType":13,"systemType":""}}],"Id":"e187d0f0-29aa-43be-b1b0-6ee5891383b9","PropertySet":{"category":9,"trimbleId":"e13ec345-2487-4bea-ba7f-09776c216ae0","pipeLength":4574.0,"isInputElement":true}}],"Id":"894adfe6-60c6-4a8c-8f68-b5a7159029b5","PropertySet":{"productLines":["Copper","Copper"],"intersectionPoint":{"X":7.2725237212046032,"Y":8.8062097884776449,"Z":6.9933372662517553E-16}}}';

    this.environment = params.searchParams.get(environment)
      ? params.searchParams.get(environment).toString().toLowerCase()
      : undefined;
    this.e2etoken = params.searchParams.get(e2etoken) ? params.searchParams.get(e2etoken).toString() : undefined;

    this.inputObjectName = params.searchParams.get(inputObjectParameter)
      ? params.searchParams.get(inputObjectParameter)
      : UserConfig.stringEmpty;

    if (window[this.inputObjectName]) {
      this.accessToken = window[this.inputObjectName][accessTokenWPF]
        ? window[this.inputObjectName][accessTokenWPF]
        : undefined;
      this.resultBoundObjectName = window[this.inputObjectName][resultBoundObjectNameWPF]
        ? window[this.inputObjectName][resultBoundObjectNameWPF]
        : undefined;
      this.dtoNodeJson = window[this.inputObjectName][dtoNodeJson]
        ? window[this.inputObjectName][dtoNodeJson]
        : undefined;
      this.consent = window[this.inputObjectName][consentWPF]
        ? window[this.inputObjectName][consentWPF]
        : this.stringEmpty;
    } else {
      this.resultBoundObjectName = undefined;
      this.accessToken = this.e2etoken ? this.e2etoken : undefined;
      this.dtoNodeJson =
        this.environment === 'e2e-testing'
          ? nodeTopazV3
          : this.environment === 'e2e-testing-no-solutions'
          ? nodeNoSolutionV3
          : undefined;
      this.consent = 'false';
    }
    return this.resultBoundObjectName;
  }
}
