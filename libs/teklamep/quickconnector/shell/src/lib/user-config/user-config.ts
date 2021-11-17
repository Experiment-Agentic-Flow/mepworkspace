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
  private static resultBoundObjectName: string;
  private static dtoNodeJson: string;
  private static e2etoken: string;
  private static useTopazV3: boolean;

  static get GetAccessToken() {
    return UserConfig.accessToken;
  }

  static get GetDtoNodeJson() {
    return UserConfig.dtoNodeJson;
  }

  static get GetResultBoundObjectName() {
    return UserConfig.resultBoundObjectName;
  }

  static get UseTopazV3(): boolean {
    return UserConfig.useTopazV3;
  }

  static setBoundObject(params: URL): string {
    const inputObjectParameter = 'input_object_name';
    const accessTokenWPF = 'accessToken';
    const resultBoundObjectNameWPF = 'resultBoundObjectName';
    const dtoNodeJson = 'dtoNodeJson';
    const environment = 'environment';
    const e2etoken = 'e2etoken';
    const useTopazV3 = 'useTopazV3';
    const node =
    '{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"072ae59a-81d4-4c4a-be9f-d44b4da0771f.0","PropertySet":{"direction":{"X":-1.0,"Y":0.0,"Z":0.0},"origin":{"X":21103.863382107134,"Y":30311.493230646873,"Z":0.0},"diameter":168.3,"connectionType":1,"connectorType":1,"systemType":""}}],"Id":"072ae59a-81d4-4c4a-be9f-d44b4da0771f","PropertySet":{"category":9,"trimbleId":"9ab2f733-0ad0-4178-ade5-ecb8126788ab","pipeLength":950.0,"isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"01ce58ea-1c23-4dbb-b420-f293efa1b3a3.1","PropertySet":{"direction":{"X":1.0,"Y":0.0,"Z":0.0},"origin":{"X":21059.606046562691,"Y":30311.493230646873,"Z":0.0},"diameter":114.3,"connectionType":1,"connectorType":1,"systemType":""}}],"Id":"01ce58ea-1c23-4dbb-b420-f293efa1b3a3","PropertySet":{"category":9,"trimbleId":"84a309eb-65c1-44a7-92df-0987c4ea89fb","pipeLength":1900.0,"isInputElement":true}}],"Id":"992c5727-c39e-461a-9c93-269f672c9758","PropertySet":{"productLines":["39a9f6b8-6e0b-47a2-adf8-54da0a038ad9","39a9f6b8-6e0b-47a2-adf8-54da0a038ad9"],"intersectionPoint":{"X":21081.734714334911,"Y":30311.493230646873,"Z":0.0}}}';
    const nodeTopazV3 =
    '{"$id":"1","Elements":[{"$id":"2","Connectors":[{"$id":"3","ConnectionIds":[],"Id":"76a4474c-a1e9-4a73-8ba4-40278fbedb9d","PropertySet":{"diameter":52.0,"systemType":"systemType","connectionType":13,"direction":{"X":0.0,"Y":1.0,"Z":0.0},"origin":{"X":500.0,"Y":0.0,"Z":0.0}}}],"Id":"2b3d01a4-9f4b-4288-a39c-e4cdfdb11aa5","PropertySet":{"category":9,"pipeLength":500.0,"isInputElement":true}},{"$id":"4","Connectors":[{"$id":"5","ConnectionIds":[],"Id":"b7702cdc-90c9-41e6-8172-2b90e7638fa5","PropertySet":{"diameter":52.0,"connectionType":13,"systemType":"systemType","direction":{"X":1.0,"Y":0.0,"Z":0.0},"origin":{"X":500.0,"Y":0.0,"Z":0.0}}}],"Id":"8af889be-4273-4c79-b7bf-c65e369af028","PropertySet":{"category":9,"pipeLength":400.0,"isInputElement":true}}],"Id":"ef7402ad-1243-4e86-bcb7-d9052dacfbf9","PropertySet":{"intersectionPoint":{"X":500,"Y":0,"Z":0},"productLines":["Copper"]}}';
    const nodeNoSolution =
    '{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"d9a732fc-3fe9-4136-a0cf-7edcaffb00ee.1","PropertySet":{"direction":{"X":-1.0,"Y":6.1230317691118863E-17,"Z":6.123233995736766E-17},"origin":{"X":11700.963109289465,"Y":7185.6560783378227,"Z":-3.637978807091713E-12},"diameter":32.0,"connectionType":15,"connectorType":1,"systemType":""}}],"Id":"d9a732fc-3fe9-4136-a0cf-7edcaffb00ee","PropertySet":{"category":1,"trimbleId":"e2b098d5-798c-4c42-b191-7c37109ba430","isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"4c1b879f-da4c-4182-b4c2-f284b05ba35a.1","PropertySet":{"direction":{"X":1.0,"Y":0.0,"Z":6.123233995736766E-17},"origin":{"X":11700.963109289465,"Y":7185.6560783378227,"Z":-3.637978807091713E-12},"diameter":28.0,"connectionType":13,"connectorType":1,"systemType":""}}],"Id":"4c1b879f-da4c-4182-b4c2-f284b05ba35a","PropertySet":{"category":9,"trimbleId":"c43ed110-dad6-489c-8326-b07b2d476655","pipeLength":249.17127752469241,"isInputElement":true}}],"Id":"8a080506-2250-492d-b5a7-8b8d7c208a15","PropertySet":{"productLines":["aaff56db-106d-4449-9b97-4131d94db27c","aaff56db-106d-4449-9b97-4131d94db27c"],"intersectionPoint":{"X":11700.963109289465,"Y":7185.6560783378227,"Z":-3.637978807091713E-12}}}';
    this.environment = params.searchParams.get(environment)
      ? params.searchParams
          .get(environment)
          .toString()
          .toLowerCase()
      : undefined;
    this.e2etoken = params.searchParams.get(e2etoken)
      ? params.searchParams
          .get(e2etoken)
          .toString()
      : undefined;

    this.inputObjectName = params.searchParams.get(inputObjectParameter)
      ? params.searchParams.get(inputObjectParameter)
      : UserConfig.stringEmpty;

    this.useTopazV3 = params.searchParams.get(useTopazV3) ? !!params.searchParams.get(useTopazV3) : false;

    if (window[this.inputObjectName]) {
      this.accessToken = window[this.inputObjectName][accessTokenWPF]
        ? window[this.inputObjectName][accessTokenWPF]
        : undefined;
      this.resultBoundObjectName = window[this.inputObjectName][
        resultBoundObjectNameWPF
      ]
        ? window[this.inputObjectName][resultBoundObjectNameWPF]
        : undefined;
      this.dtoNodeJson = window[this.inputObjectName][dtoNodeJson]
        ? window[this.inputObjectName][dtoNodeJson]
        : undefined;

      this.useTopazV3 = window[this.inputObjectName][useTopazV3]
        ? window[this.inputObjectName][useTopazV3] :
        false;
    } else {
      this.resultBoundObjectName = undefined;
      this.accessToken = this.e2etoken ? this.e2etoken : undefined;
      if(this.UseTopazV3){
        this.dtoNodeJson =
        this.environment === 'e2e-testing'
          ? nodeTopazV3
          : undefined;
      }
      else{
        this.dtoNodeJson =
        this.environment === 'e2e-testing'
          ? node
          : this.environment === 'e2e-testing-no-solutions'
          ? nodeNoSolution
          : undefined;
      }
    }
    return this.resultBoundObjectName;
  }
}
