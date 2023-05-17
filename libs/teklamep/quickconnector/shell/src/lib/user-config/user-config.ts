/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

@Injectable()
export class UserConfig {
  //Use '' instead of stringEmpty because the self-statically instantiating is not supported in Angular 15+
  private static stringEmpty = '';
  private static inputObjectName = '';
  private static accessToken = '';
  private static environment = '';
  private static consent = '';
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
    
    //const moreSolutionsNodeTopazV3 = '{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"69ac1b16-f0ba-47e3-bcd0-62eb8170eff6.1","PropertySet":{"direction":{"X":1.0,"Y":0.0,"Z":6.12323399573677E-17},"upDirection":{"X":6.12323399573677E-17,"Y":0.0,"Z":-1.0},"origin":{"X":526.25788911700329,"Y":0.0,"Z":4.0389678347315804E-28},"shape":"Round","innerDiameter":28.0,"diameter":28.0,"connectionType":13,"systemType":""}}],"Id":"69ac1b16-f0ba-47e3-bcd0-62eb8170eff6","PropertySet":{"category":9,"trimbleId":"33208d20-db9f-4a61-b26f-fbb3e4090c05","pipeLength":526.25788911700329,"isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"fe7c5dd1-93a7-43e2-a9b3-ff75311d718f.0","PropertySet":{"direction":{"X":-7.8170025846925668E-08,"Y":0.999999999999997,"Z":6.12323399573677E-17},"upDirection":{"X":4.7865335971351726E-24,"Y":-6.1232339957367512E-17,"Z":1.0},"origin":{"X":545.25788911700329,"Y":-19.0,"Z":-1.1634145488045196E-15},"shape":"Round","innerDiameter":28.0,"diameter":28.0,"connectionType":13,"systemType":""}}],"Id":"fe7c5dd1-93a7-43e2-a9b3-ff75311d718f","PropertySet":{"category":9,"trimbleId":"33208d20-db9f-4a61-b26f-fbb3e4090c05","pipeLength":1281.000000000002,"isInputElement":true}},{"Connectors":[{"$id":"3","ConnectionIds":[],"Id":"7ca88971-d74b-4d50-a24d-61c627a619be.0","PropertySet":{"direction":{"X":-1.0,"Y":0.0,"Z":6.12323399573677E-17},"upDirection":{"X":6.12323399573677E-17,"Y":0.0,"Z":1.0},"origin":{"X":564.25788911700329,"Y":0.0,"Z":1.1634144591903247E-15},"shape":"Round","innerDiameter":28.0,"diameter":28.0,"connectionType":13,"systemType":""}}],"Id":"7ca88971-d74b-4d50-a24d-61c627a619be","PropertySet":{"category":9,"trimbleId":"33208d20-db9f-4a61-b26f-fbb3e4090c05","pipeLength":962.00020368885453,"isInputElement":true}}],"Id":"b310b2e6-7e7b-4c7e-aad4-f4dd504c9353","PropertySet":{"productLines":["SANHA Therm","SANHA Therm","SANHA Therm"],"intersectionPoint":{"X":545.25788763177275,"Y":0.0,"Z":5.81707139315861E-16}}}';
    
    const nodeTopazV3 =
    '[{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"76a4474c-a1e9-4a73-8ba4-40278fbedb9d","PropertySet":{"shape":"Round","diameter":52,"innerDiameter":52,"systemType":"systemType","connectionType":13,"direction":{"X":0,"Y":1,"Z":0},"upDirection":{"X":0,"Y":0,"Z":0},"origin":{"X":500,"Y":0,"Z":0}}}],"Id":"2b3d01a4-9f4b-4288-a39c-e4cdfdb11aa5","PropertySet":{"category":9,"pipeLength":500,"tradeDisciplines":"Piping","isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"b7702cdc-90c9-41e6-8172-2b90e7638fa5","PropertySet":{"shape":"Round","diameter":52,"innerDiameter":52,"connectionType":13,"systemType":"systemType","direction":{"X":1,"Y":0,"Z":0},"upDirection":{"X":0,"Y":0,"Z":0},"origin":{"X":500,"Y":0,"Z":0}}}],"Id":"8af889be-4273-4c79-b7bf-c65e369af028","PropertySet":{"category":9,"pipeLength":400,"tradeDisciplines":"Piping","isInputElement":true}}],"Id":"ef7402ad-1243-4e86-bcb7-d9052dacfbf9","PropertySet":{"intersectionPoint":{"X":500,"Y":0,"Z":0},"productLines":["Copper"],"tradeDisciplines":["Piping"]}}]';
    const nodeNoSolutionV3 =
      '[{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"6421b228-f043-43bd-bb1a-ff98dd1b1634.0","PropertySet":{"direction":{"X":0.63676843814440742,"Y":0.77105509283262774,"Z":6.12323399573677E-17},"upDirection":{"X":0,"Y":0.0,"Z":1.0},"origin":{"X":0.0,"Y":0.0,"Z":0.0},"diameter":22.0,"shape":"Round","connectionType":13,"systemType":""}}],"Id":"6421b228-f043-43bd-bb1a-ff98dd1b1634","PropertySet":{"category":9,"trimbleId":"e13ec345-2487-4bea-ba7f-09776c216ae0","pipeLength":1150.0000000000007,"isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"e187d0f0-29aa-43be-b1b0-6ee5891383b9.0","PropertySet":{"direction":{"X":-1.0,"Y":0.0,"Z":6.12323399573677E-17},"upDirection":{"X":0,"Y":0.0,"Z":1.0},"origin":{"X":37.484350896160322,"Y":8.8062097884776449,"Z":0.0},"diameter":22.0,"shape":"Round","connectionType":13,"systemType":""}}],"Id":"e187d0f0-29aa-43be-b1b0-6ee5891383b9","PropertySet":{"category":9,"trimbleId":"e13ec345-2487-4bea-ba7f-09776c216ae0","pipeLength":4574.0,"isInputElement":true}}],"Id":"894adfe6-60c6-4a8c-8f68-b5a7159029b5","PropertySet":{"productLines":["Copper","Copper"],"tradeDisciplines":["Piping"],"intersectionPoint":{"X":7.2725237212046032,"Y":8.8062097884776449,"Z":6.9933372662517553E-16}}}]';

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
