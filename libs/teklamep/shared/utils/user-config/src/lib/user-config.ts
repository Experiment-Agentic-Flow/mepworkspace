/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

export enum OpenMode {
  /// Pipes and Ducts
  ForFlowpaths = 'forflowpaths',
  ///  Fittings
  ForFittings = 'forfittings',
  /// Valves
  ForValves = 'forvalves',
  /// Pumps
  ForPumps = 'forpumps',
  /// Equipment
  ForEquipment = 'forequipment',
}

export enum Discipline {
  /// Piping
  Piping = 'Piping',
  /// Ventilation
  Ventilation = 'Ventilation',
}

@Injectable()
export class UserConfig {
  private static readonly stringEmpty = '';
  private static readonly wpfDisciplineUrlParam = 'discipline';

  private static openMode: string = OpenMode.ForFittings.toString();
  private static discipline: string = Discipline.Piping.toString();
  private static editTrimbleId = UserConfig.stringEmpty;
  private static protractorTrimbleId = UserConfig.stringEmpty;
  private static protractorAccessToken = UserConfig.stringEmpty;
  private static accessToken = UserConfig.stringEmpty;
  private static inputObjectName = UserConfig.stringEmpty;
  private static resultBoundObjectName: string;
  private static isDisciplineGiven: boolean = false;

  static get StringEmpty(): string {
    return UserConfig.stringEmpty;
  }

  static get TrimbleIdForEdit(): string {
    return UserConfig.editTrimbleId;
  }

  static get OpenMode(): string {
    return UserConfig.openMode;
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

  static get IsDisciplineGiven(): boolean {
    return UserConfig.isDisciplineGiven;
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
    const openMode = 'openmode';

    this.inputObjectName = params.searchParams.get(inputObjectParameter)
      ? params.searchParams.get(inputObjectParameter)
      : UserConfig.stringEmpty;

    this.openMode = params.searchParams.get(openMode)
      ? params.searchParams.get(openMode).toString().toLowerCase()
      : OpenMode.ForFlowpaths;

    this.protractorTrimbleId = params.searchParams.get(e2eTrimbleId)
      ? params.searchParams.get(e2eTrimbleId)
      : undefined;

    this.protractorAccessToken = params.searchParams.get(e2eAccessToken)
      ? params.searchParams.get(e2eAccessToken)
      : undefined;

    this.discipline = params.searchParams.get(this.wpfDisciplineUrlParam)
      ? params.searchParams.get(this.wpfDisciplineUrlParam).toString().toLowerCase()
      : Discipline.Piping.toLowerCase();

    this.isDisciplineGiven = params.searchParams.get(this.wpfDisciplineUrlParam) ? true : false;
  }

  /**
   * Get the parameters from the bound object
   */
  private static getParametersFromBoundObject(): void {
    const wpfTrimbleId = 'trimbleID';
    const wpfAccessToken = 'accessToken';
    const wpfOpenModeUrlParam = 'openMode';
    const wpfResultBoundObjectName = 'resultBoundObjectName';

    this.openMode =
      window[this.inputObjectName][wpfOpenModeUrlParam] && window[this.inputObjectName][wpfOpenModeUrlParam].toString()
        ? window[this.inputObjectName][wpfOpenModeUrlParam].toString().toLowerCase()
        : OpenMode.ForFlowpaths;

    this.discipline =
      window[this.inputObjectName][this.wpfDisciplineUrlParam] &&
      window[this.inputObjectName][this.wpfDisciplineUrlParam].toString()
        ? window[this.inputObjectName][this.wpfDisciplineUrlParam].toString().toLowerCase()
        : Discipline.Piping.toLowerCase();

    this.accessToken = window[this.inputObjectName][wpfAccessToken]
      ? window[this.inputObjectName][wpfAccessToken]
      : undefined;

    this.editTrimbleId = window[this.inputObjectName][wpfTrimbleId]
      ? window[this.inputObjectName][wpfTrimbleId]
      : undefined;

    this.resultBoundObjectName = window[this.inputObjectName][wpfResultBoundObjectName]
      ? window[this.inputObjectName][wpfResultBoundObjectName]
      : undefined;

    this.isDisciplineGiven =
      window[this.inputObjectName][this.wpfDisciplineUrlParam] &&
      window[this.inputObjectName][this.wpfDisciplineUrlParam].toString()
        ? true
        : false;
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
