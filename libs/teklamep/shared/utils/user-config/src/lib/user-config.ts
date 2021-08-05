/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

@Injectable()
export class UserConfig {
  private static readonly stringEmpty = '';
  private static readonly categoryWPF = 'category';
  private static readonly disciplineWPF = 'discipline';
  private static category = UserConfig.stringEmpty;
  private static discipline = UserConfig.stringEmpty;
  private static editTrimbleId = UserConfig.stringEmpty;
  private static protractorTrimbleId = UserConfig.stringEmpty;
  private static protractorAccessToken = UserConfig.stringEmpty;
  private static accessToken = UserConfig.stringEmpty;
  private static inputObjectName = UserConfig.stringEmpty;
  private static resultBoundObjectName: string;

  private static readonly pipesCategory = 'flowpath';
  private static readonly ductsCategory = 'flowpathrect';
  private static readonly pipeDiscipline = 'Piping';

  static get StringEmpty(): string {
    return UserConfig.stringEmpty;
  }

  static get TrimbleIdForEdit(): string {
    return UserConfig.editTrimbleId;
  }

  static get Category(): string {
    return UserConfig.category;
  }

  static get Discipline(): string {
    return UserConfig.discipline;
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

  static get DuctsCategory(): string {
    return UserConfig.ductsCategory;
  }

  static get PipeDiscipline(): string {
    return UserConfig.pipeDiscipline;
  }

  static setBoundObject(params: URL): string {
    this.getParametersFromURL(params);
    if (window[this.inputObjectName]) {
      this.getParametersFromBoundObject();
    } else {
      this.initializeParameters();
    }
    return this.resultBoundObjectName;
  }

  /**
   * Get the Parameters from the URL
   * @param params URL paramter
   */
  private static getParametersFromURL(params: URL): void {
    const inputObjectParameter = 'input_object_name';
    const e2eTrimbleId = 'e2etrimbleid';
    const e2eAccessToken = 'e2etoken';
    this.inputObjectName = params.searchParams.get(inputObjectParameter)
      ? params.searchParams.get(inputObjectParameter)
      : UserConfig.stringEmpty;
    this.category = params.searchParams.get(this.categoryWPF)
      ? params.searchParams.get(this.categoryWPF).toString().toLowerCase()
      : undefined;
    this.protractorTrimbleId = params.searchParams.get(e2eTrimbleId)
      ? params.searchParams.get(e2eTrimbleId)
      : undefined;

    this.protractorAccessToken = params.searchParams.get(e2eAccessToken)
      ? params.searchParams.get(e2eAccessToken)
      : undefined;

    this.discipline = params.searchParams.get(this.disciplineWPF)
      ? params.searchParams.get(this.disciplineWPF).toString().toLowerCase()
      : undefined;
  }

  /**
   * Get the parameters from the bound object
   */
  private static getParametersFromBoundObject(): void {
    const accessTokenWPF = 'accessToken';
    const resultBoundObjectNameWPF = 'resultBoundObjectName';
    const wpfTrimbleId = 'trimbleID';

    this.accessToken = window[this.inputObjectName][accessTokenWPF]
      ? window[this.inputObjectName][accessTokenWPF]
      : undefined;
    this.resultBoundObjectName = window[this.inputObjectName][resultBoundObjectNameWPF]
      ? window[this.inputObjectName][resultBoundObjectNameWPF]
      : undefined;
    this.editTrimbleId = window[this.inputObjectName][wpfTrimbleId]
      ? window[this.inputObjectName][wpfTrimbleId]
      : undefined;
    this.category =
      window[this.inputObjectName][this.categoryWPF] && window[this.inputObjectName][this.categoryWPF].toString()
        ? window[this.inputObjectName][this.categoryWPF].toString().toLowerCase()
        : undefined;
    this.discipline =
      window[this.inputObjectName][this.disciplineWPF] && window[this.inputObjectName][this.disciplineWPF].toString()
        ? window[this.inputObjectName][this.disciplineWPF].toString().toLowerCase()
        : undefined;
  }

  /**
   * Initialize parameters with the default values
   */
  private static initializeParameters() {
    this.resultBoundObjectName = undefined;
    this.accessToken = this.protractorAccessToken ? this.protractorAccessToken : undefined;
    this.editTrimbleId = this.protractorTrimbleId ? this.protractorTrimbleId : undefined;
  }
}
