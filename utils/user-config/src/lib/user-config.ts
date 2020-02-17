/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

@Injectable()
export class UserConfig {
  private static stringEmpty = '';
  private static category = UserConfig.stringEmpty;
  private static editTrimbleId = UserConfig.stringEmpty;
  private static protractorTrimbleId = UserConfig.stringEmpty;
  private static accessToken = UserConfig.stringEmpty;
  private static inputObjectName = UserConfig.stringEmpty;
  private static resultBoundObjectName: string;

  private static readonly pipesCategory = 'flowpath';

  static get StringEmpty(): string {
    return UserConfig.stringEmpty;
  }

  static get TrimbleIdForEdit(): string {
    return UserConfig.editTrimbleId;
  }

  static get Category(): string {
    return UserConfig.category;
  }

  static get AccessToken(): string {
    return UserConfig.accessToken;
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
    const resultBoundObjectNameWPF = 'resultBoundObjectName';
    const categoryWPF = 'category';
    const wpfTrimbleId = 'trimbleID';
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
    this.protractorTrimbleId = params.searchParams.get(e2eTrimbleId)
      ? params.searchParams.get(e2eTrimbleId)
      : undefined;
    if (window[this.inputObjectName]) {
      this.accessToken = window[this.inputObjectName][accessTokenWPF]
        ? window[this.inputObjectName][accessTokenWPF]
        : undefined;
      this.resultBoundObjectName = window[this.inputObjectName][
        resultBoundObjectNameWPF
      ]
        ? window[this.inputObjectName][resultBoundObjectNameWPF]
        : undefined;
      this.editTrimbleId = window[this.inputObjectName][wpfTrimbleId]
        ? window[this.inputObjectName][wpfTrimbleId]
        : undefined;
      this.category =
        window[this.inputObjectName][categoryWPF] &&
        window[this.inputObjectName][categoryWPF].toString()
          ? window[this.inputObjectName][categoryWPF].toString().toLowerCase()
          : undefined;
    } else {
      this.accessToken = undefined;
      this.resultBoundObjectName = undefined;
      this.editTrimbleId = this.protractorTrimbleId
        ? this.protractorTrimbleId
        : undefined;
    }
    return this.resultBoundObjectName;
  }
}
