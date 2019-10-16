/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

@Injectable()
export class UserConfig {
  static stringEmpty = '';
  static trimbleId = UserConfig.stringEmpty;
  static region = UserConfig.stringEmpty;
  static category = UserConfig.stringEmpty;
  static systemTypes: Array<string> = new Array<string>();
  static accessToken = UserConfig.stringEmpty;
  static language = UserConfig.stringEmpty;
  static inputObjectName = UserConfig.stringEmpty;
  static resultBoundObjectName: string;

  static readonly pipesCategory = 'flowpath';

  static setBoundObject(params: URL): string {
    const inputObjectParameter = 'input_object_name';
    const accessTokenWPF = 'accessToken';
    const regionWPF = 'region';
    const resultBoundObjectNameWPF = 'resultBoundObjectName';
    const languageWPF = 'uILanguage';
    const trimbleIdWPF = 'trimbleID';
    const systemTypesWPF = 'systemTypes';
    const categoryWPF = 'category';

    this.inputObjectName = params.searchParams.get(inputObjectParameter)
      ? params.searchParams.get(inputObjectParameter)
      : UserConfig.stringEmpty;
    if (window[this.inputObjectName]) {
      this.accessToken = window[this.inputObjectName][accessTokenWPF]
        ? window[this.inputObjectName][accessTokenWPF]
        : undefined;
      this.region = window[this.inputObjectName][regionWPF]
        ? window[this.inputObjectName][regionWPF]
        : undefined;
      this.resultBoundObjectName = window[this.inputObjectName][
        resultBoundObjectNameWPF
      ]
        ? window[this.inputObjectName][resultBoundObjectNameWPF]
        : undefined;
      this.language = window[this.inputObjectName][languageWPF]
        ? window[this.inputObjectName][languageWPF]
        : undefined;
      this.trimbleId = window[this.inputObjectName][trimbleIdWPF]
        ? window[this.inputObjectName][trimbleIdWPF]
        : undefined;
      this.systemTypes = window[this.inputObjectName][systemTypesWPF]
        ? window[this.inputObjectName][systemTypesWPF]
        : undefined;
      this.category =
        window[this.inputObjectName][categoryWPF] &&
        window[this.inputObjectName][categoryWPF].toString()
          ? window[this.inputObjectName][categoryWPF].toString().toLowerCase()
          : undefined;
    } else {
      this.accessToken = undefined;
      this.region = undefined;
      this.resultBoundObjectName = undefined;
      this.language = undefined;
      this.trimbleId = undefined;
      this.systemTypes = undefined;
      this.category = undefined;
    }

    console.log(this.category);
    return this.resultBoundObjectName;
  }
}
