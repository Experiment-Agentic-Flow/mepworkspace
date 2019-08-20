/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Params } from '@angular/router';

@Injectable()
export class UserConfig {
  static stringEmpty = '';
  static trimbleId = UserConfig.stringEmpty;
  static region = UserConfig.stringEmpty;
  static category = UserConfig.stringEmpty;
  static systemTypes: Array<string> = new Array<string>();
  static accessToken = UserConfig.stringEmpty;
  static language = UserConfig.stringEmpty;
  // consts for wpfClient
  static accessTokenWPF = 'access_token';
  static categoryWPF = 'category';
  static regionWPF = 'region';
  static languageWPF = 'language';
  static trimbleIdWPF = 'trimble_id';
  static systemTypesWPF = 'system_types';

  private static getParameterByName(name) {
    const match = RegExp(`[#&]${name}=([^&]*)`).exec(window.location.hash);
    return match && decodeURIComponent(match[1].replace(/\+/g, ' '));
  }

  static setParameters(params: URL) {
    this.accessToken = this.getParameterByName(UserConfig.accessTokenWPF);
    this.category = (params.searchParams.get(UserConfig.categoryWPF)
      ? params.searchParams.get(UserConfig.categoryWPF)
      : UserConfig.stringEmpty
    );
    this.region = params.searchParams.get(UserConfig.regionWPF) ? params.searchParams.get(UserConfig.regionWPF) : UserConfig.stringEmpty;
    this.language = params.searchParams.get(UserConfig.languageWPF) ?
      params.searchParams.get(UserConfig.languageWPF) : UserConfig.stringEmpty;
    this.trimbleId = params.searchParams.get(UserConfig.trimbleIdWPF)
      ? params.searchParams.get(UserConfig.trimbleIdWPF)
      : UserConfig.stringEmpty;
    this.systemTypes = params.searchParams.get(UserConfig.systemTypesWPF)
      ? params.searchParams.get(UserConfig.categoryWPF).split(',')
      : ['-'];
  }
}
