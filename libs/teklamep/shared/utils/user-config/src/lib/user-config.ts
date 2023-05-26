/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { DataInput, PortalConfigBase, PortalConfigurationManager } from './portal-configuration';

export interface ElementSelectorConfig extends PortalConfigBase {
  openMode: OpenMode;
  isEditMode: boolean;
  discipline: string;
  shape: string;
  trimbleIdForEdit: string;
  commonProperties: Record<string, string>;
}

export interface ContentBrowserConfig extends PortalConfigBase {
  isEditMode: boolean;
  preselectedProductType: string;
  preselectedComponentGroup: string;
  trimbleIdForEdit: string;
}

export interface SystemManagerConfig extends PortalConfigBase {
  content: string | Record<string, string>;
  preselectedDiscipline: string;
}

export interface QuickConnectorConfig extends PortalConfigBase {
  dtoNodeJson: any[];
  uiLanguage: string;
}

export enum OpenMode {
  /// Pipes and Ducts
  ForFlowpaths = 'forflowpaths',
  ///  Fittings
  ForFittings = 'forfittings',
  /// Equipment
  ForEquipment = 'forequipment',
  /// Systems
  ForSystems = 'forsystems',
}

@Injectable()
export class UserConfig {
  //Use '' instead of stringEmpty because the self-statically instantiating is not supported in Angular 15+
  private static readonly stringEmpty = '';
  private static readonly wpfDisciplineUrlParam = 'discipline';
  private static readonly wpfShapeUrlParam = 'shape';
  private static openMode = OpenMode.ForFittings;
  private static discipline = '';
  private static shape = '';
  private static editTrimbleId = '';
  private static preselectedProductType = '';
  private static preselectedComponentGroup = '';
  private static protractorTrimbleId = '';
  private static protractorAccessToken = '';
  private static accessToken = '';
  private static featureFlags: Record<string, boolean> = {};
  private static commonProperties: Record<string, string> = {};
  private static portalConfig: PortalConfigBase;
  private static inputObjectName = '';
  private static resultBoundObjectName: string;
  private static isDisciplineGiven = false;
  private static isShapeGiven = false;
  private static isEditMode = false;
  private static consent = '';
  private static content = '';
  private static preselectedDiscipline = '';
  private static clearCache = false;
  private static possibleCommonPropertiesFromURL = [
    'commonShape', //this property is used only for getting shape common properties from URL
    'productType',
    'productClass',
    'type',
    'productLine',
    'manufacturerName',
    'diameter1Description',
    'diameter1',
    'diameter2Description',
    'diameter2',
    'diameter3Description',
    'diameter3',
    'width1',
    'width1Description',
    'height1',
    'height1Description',
    'width2',
    'width2Description',
    'height2',
    'height2Description',
    'width3',
    'width3Description',
    'height3',
    'height3Description',
  ];

  public static showSearchBar = 'ShowSearchBar';

  static get BasePortalConfig(): PortalConfigBase {
    return UserConfig.portalConfig;
  }

  static getPortalConfig<T extends PortalConfigBase>(): T {
    return UserConfig.portalConfig as T;
  }

  static setPortalConfig<T extends PortalConfigBase>(portalConfig: T): void {
    UserConfig.portalConfig = portalConfig;
  }

  static get StringEmpty(): string {
    return UserConfig.stringEmpty;
  }

  static get TrimbleIdForEdit(): string {
    return UserConfig.editTrimbleId;
  }

  static get OpenMode(): OpenMode {
    return UserConfig.openMode;
  }

  static get Discipline(): string {
    return UserConfig.discipline;
  }

  static get Shape(): string {
    return UserConfig.shape;
  }

  static get PreselectedProductType(): string {
    return UserConfig.preselectedProductType;
  }

  static get PreselectedComponentGroup(): string {
    return UserConfig.preselectedComponentGroup;
  }

  static get FeatureFlags() {
    return UserConfig.featureFlags;
  }

  static get CommonProperties() {
    return UserConfig.commonProperties;
  }

  static get IsEditMode(): boolean {
    return UserConfig.isEditMode;
  }

  static get Consent(): string {
    return UserConfig.consent;
  }

  static set Consent(consent: string) {
    UserConfig.consent = consent;
  }

  static get Content(): string {
    return UserConfig.content;
  }

  static set Content(content: string) {
    UserConfig.content = content;
  }

  static get PreselectedDiscipline(): string {
    return UserConfig.preselectedDiscipline;
  }

  static set PreselectedDiscipline(discipline: string) {
    UserConfig.preselectedDiscipline = discipline;
  }

  static get AccessToken(): string {
    return UserConfig.accessToken;
  }

  static set AccessToken(accessToken: string) {
    UserConfig.accessToken = accessToken;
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

  static get IsShapeGiven(): boolean {
    return UserConfig.isShapeGiven;
  }

  static get ClearCache(): boolean {
    return UserConfig.clearCache;
  }

  static resetEditTrimbleId() {
    this.editTrimbleId = UserConfig.stringEmpty;
  }

  static resetPreselectedComponentGroup() {
    this.preselectedComponentGroup = UserConfig.stringEmpty;
  }

  static resetPreselectedProductType() {
    this.preselectedProductType = UserConfig.stringEmpty;
  }

  static setCommunicationConfig<T extends PortalConfigBase>(params: URL, input: DataInput<T>): void {
    this.getParametersFromURL(params);
    const configurationManager = new PortalConfigurationManager();
    this.portalConfig = configurationManager.getConfig<T>(input);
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
    const showSearchBar = 'showsearchbar';
    const inputObjectParameter = 'input_object_name';
    const e2eTrimbleId = 'e2etrimbleid';
    const e2eAccessToken = 'e2etoken';
    const openMode = 'openmode';
    const preselectedProductType = 'producttype';
    const preselectedComponentGroup = 'componentgroup';
    const editmode = 'editmode';
    const clearCache = 'clearcache';

    this.inputObjectName = params.searchParams.get(inputObjectParameter)
      ? params.searchParams.get(inputObjectParameter)
      : UserConfig.stringEmpty;

    this.openMode = params.searchParams.get(openMode)
      ? (params.searchParams.get(openMode).toString().toLowerCase() as OpenMode)
      : OpenMode.ForFlowpaths;

    this.protractorTrimbleId = params.searchParams.get(e2eTrimbleId)
      ? params.searchParams.get(e2eTrimbleId)
      : undefined;

    this.preselectedProductType = params.searchParams.get(preselectedProductType)
      ? params.searchParams.get(preselectedProductType)
      : undefined;

    this.preselectedComponentGroup = params.searchParams.get(preselectedComponentGroup)
      ? params.searchParams.get(preselectedComponentGroup)
      : undefined;

    this.protractorAccessToken = params.searchParams.get(e2eAccessToken)
      ? params.searchParams.get(e2eAccessToken)
      : undefined;

    this.isDisciplineGiven = !!params.searchParams.get(this.wpfDisciplineUrlParam);

    this.discipline = this.isDisciplineGiven
      ? params.searchParams.get(this.wpfDisciplineUrlParam).toString().toLowerCase()
      : undefined;

    this.isShapeGiven = !!params.searchParams.get(this.wpfShapeUrlParam);

    this.shape = this.isShapeGiven
      ? params.searchParams.get(this.wpfShapeUrlParam).toString().toLowerCase()
      : undefined;

    this.clearCache = params.searchParams.get(clearCache) === 'true';

    this.commonProperties = {};

    for (const property of this.possibleCommonPropertiesFromURL) {
      if (params.searchParams.get(property)) {
        this.commonProperties[property] = params.searchParams.get(property);
      }
    }

    this.featureFlags = {};

    this.isEditMode = params.searchParams.get(editmode) === 'true';

    this.consent = 'false';

    this.content = undefined;

    this.preselectedDiscipline = undefined;

    if (params.searchParams.get(showSearchBar)) {
      this.featureFlags[UserConfig.showSearchBar] = params.searchParams.get(showSearchBar) === 'true';
    }
  }

  /**
   * Get the parameters from the bound object
   */
  private static getParametersFromBoundObject(): void {
    const wpfTrimbleId = 'trimbleID';
    const wpfAccessToken = 'accessToken';
    const wpfOpenModeUrlParam = 'openMode';
    const wpfOpenModeDescriptionUrlParam = 'openModeDescription';
    const wpfResultBoundObjectName = 'resultBoundObjectName';
    const wpfFeatureFlags = 'featureFlags';
    const wpfCommonProperties = 'commonProperties';
    const wpfIsEditMode = 'isEditMode';
    const preselectedProductType = 'preselectedProductType';
    const preselectedComponentGroup = 'preselectedComponentGroup';
    const wpfDataCollectionConsent = 'consent';
    const wpfContentJson = 'contentJson';
    const wpfPreselectedDiscipline = 'preselectedDiscipline';

    let openModeClientKey = window[this.inputObjectName][wpfOpenModeUrlParam];

    if (window[this.inputObjectName][wpfOpenModeDescriptionUrlParam]) {
      openModeClientKey = window[this.inputObjectName][wpfOpenModeDescriptionUrlParam];
    }

    this.openMode = openModeClientKey
      ? (openModeClientKey.toString().toLowerCase() as OpenMode)
      : OpenMode.ForFlowpaths;

    this.featureFlags = window[this.inputObjectName][wpfFeatureFlags]
      ? JSON.parse(window[this.inputObjectName][wpfFeatureFlags])
      : {};

    this.accessToken = window[this.inputObjectName][wpfAccessToken]
      ? window[this.inputObjectName][wpfAccessToken]
      : undefined;

    this.consent = window[this.inputObjectName][wpfDataCollectionConsent]
      ? window[this.inputObjectName][wpfDataCollectionConsent]
      : this.stringEmpty;

    this.resultBoundObjectName = window[this.inputObjectName][wpfResultBoundObjectName]
      ? window[this.inputObjectName][wpfResultBoundObjectName]
      : undefined;

    if (this.openMode !== OpenMode.ForSystems) {
      this.isDisciplineGiven =
        !!window[this.inputObjectName][this.wpfDisciplineUrlParam] &&
        !!window[this.inputObjectName][this.wpfDisciplineUrlParam].toString();

      this.discipline = this.isDisciplineGiven
        ? window[this.inputObjectName][this.wpfDisciplineUrlParam].toString().toLowerCase()
        : undefined;

      this.isEditMode = window[this.inputObjectName][wpfIsEditMode]
        ? window[this.inputObjectName][wpfIsEditMode]
        : false;

      this.editTrimbleId = window[this.inputObjectName][wpfTrimbleId]
        ? window[this.inputObjectName][wpfTrimbleId]
        : undefined;

      this.preselectedProductType = window[this.inputObjectName][preselectedProductType]
        ? window[this.inputObjectName][preselectedProductType]
        : undefined;

      this.preselectedComponentGroup = window[this.inputObjectName][preselectedComponentGroup]
        ? window[this.inputObjectName][preselectedComponentGroup]
        : undefined;

      this.commonProperties = window[this.inputObjectName][wpfCommonProperties]
        ? JSON.parse(window[this.inputObjectName][wpfCommonProperties])
        : {};

      this.isShapeGiven =
        !!window[this.inputObjectName][this.wpfShapeUrlParam] &&
        !!window[this.inputObjectName][this.wpfShapeUrlParam].toString();

      this.shape = this.isShapeGiven
        ? window[this.InputObjectName][this.wpfShapeUrlParam].toString().toLowerCase()
        : undefined;
    } else {
      this.content = window[this.InputObjectName][wpfContentJson]
        ? window[this.InputObjectName][wpfContentJson]
        : undefined;

      this.preselectedDiscipline = window[this.InputObjectName][wpfPreselectedDiscipline]
        ? window[this.InputObjectName][wpfPreselectedDiscipline]
        : undefined;
    }
  }
  /**
   * Reset parameters with the default values
   */
  static resetParametersToDefault(): void {
    this.openMode = OpenMode.ForFlowpaths;
    this.featureFlags = {};
    this.consent = this.stringEmpty;
    this.resultBoundObjectName = this.stringEmpty;
    this.isDisciplineGiven = false;
    this.discipline = this.stringEmpty;
    this.isEditMode = false;
    this.editTrimbleId = this.stringEmpty;
    this.preselectedProductType = this.stringEmpty;
    this.preselectedComponentGroup = this.stringEmpty;
    this.commonProperties = {};
    this.isShapeGiven = false;
    this.shape = this.stringEmpty;
    this.content = this.stringEmpty;
    this.preselectedDiscipline = this.stringEmpty;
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
