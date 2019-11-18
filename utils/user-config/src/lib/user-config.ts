/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { pumpCategory } from 'libs/ps/util/src/lib/util-data';

@Injectable()
export class UserConfig {
  static stringEmpty = '';
  static trimbleId = UserConfig.stringEmpty;
  static region = UserConfig.stringEmpty;
  static category = UserConfig.stringEmpty;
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
    const categoryWPF = 'category';

    this.inputObjectName = params.searchParams.get(inputObjectParameter)
      ? params.searchParams.get(inputObjectParameter)
      : UserConfig.stringEmpty;
    this.category = params.searchParams.get(categoryWPF)
      ? params.searchParams
          .get(categoryWPF)
          .toString()
          .toLowerCase()
      : undefined;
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
    }
    return this.resultBoundObjectName;
  }
}
