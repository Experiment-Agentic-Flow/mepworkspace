/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

@Injectable()
export class UserConfig {
  private static stringEmpty = '';
  private static trimbleIdForEdit = UserConfig.stringEmpty;
  private static region = UserConfig.stringEmpty;
  private static category = UserConfig.stringEmpty;
  private static accessToken = UserConfig.stringEmpty;
  private static language = UserConfig.stringEmpty;
  private static inputObjectName = UserConfig.stringEmpty;
  private static e2eEditId = UserConfig.stringEmpty;
  private static resultBoundObjectName: string;

  private static readonly pipesCategory = 'flowpath';

  static get StringEmpty(): string {
    return UserConfig.stringEmpty;
  }

  static get TrimbleIdForEdit(): string {
    return UserConfig.trimbleIdForEdit;
  }

  static get Region(): string {
    return UserConfig.region;
  }

  static get Category(): string {
    return UserConfig.category;
  }

  static get AccessToken(): string {
    return UserConfig.accessToken;
  }

  static get Language(): string {
    return UserConfig.language;
  }

  static get InputObjectName(): string {
    return UserConfig.inputObjectName;
  }

  static get ResultBoundObjectName(): string {
    return UserConfig.resultBoundObjectName;
  }

  static get PipesCategory(): string {
    return UserConfig.pipesCategory;
  }

  static setBoundObject(params: URL): string {
    const inputObjectParameter = 'input_object_name';
    const accessTokenWPF = 'accessToken';
    const regionWPF = 'region';
    const resultBoundObjectNameWPF = 'resultBoundObjectName';
    const languageWPF = 'uILanguage';
    const wpfTrimbleId = 'trimbleID';
    const categoryWPF = 'category';
    const e2eTrimbleId = 'e2eTrimbleID';

    this.inputObjectName = params.searchParams.get(inputObjectParameter)
      ? params.searchParams.get(inputObjectParameter)
      : UserConfig.stringEmpty;
    this.category = params.searchParams.get(categoryWPF)
      ? params.searchParams
          .get(categoryWPF)
          .toString()
          .toLowerCase()
      : undefined;
    this.e2eEditId = params.searchParams.get(e2eTrimbleId)
      ? params.searchParams.get(e2eTrimbleId)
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
      this.trimbleIdForEdit = window[this.inputObjectName][wpfTrimbleId]
        ? window[this.inputObjectName][wpfTrimbleId]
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
      this.trimbleIdForEdit = this.e2eEditId ? this.e2eEditId : undefined;
    }
    return this.resultBoundObjectName;
  }
}
