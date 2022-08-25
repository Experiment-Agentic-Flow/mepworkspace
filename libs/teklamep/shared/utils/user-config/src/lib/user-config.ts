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

@Injectable()
export class UserConfig {
  private static readonly stringEmpty = '';
  private static readonly wpfDisciplineUrlParam = 'discipline';
  private static readonly wpfShapeUrlParam = 'shape';

  private static openMode: string = OpenMode.ForFittings.toString();
  private static discipline: string = UserConfig.stringEmpty;
  private static shape: string = UserConfig.stringEmpty;
  private static editTrimbleId = UserConfig.stringEmpty;
  private static preselectedProductType = UserConfig.stringEmpty;
  private static preselectedComponentGroup = UserConfig.stringEmpty;
  private static protractorTrimbleId = UserConfig.stringEmpty;
  private static protractorAccessToken = UserConfig.stringEmpty;
  private static accessToken = UserConfig.stringEmpty;
  private static featureFlags: Record<string, boolean> = {};
  private static commonProperties: Record<string, string> = {};
  private static inputObjectName = UserConfig.stringEmpty;
  private static resultBoundObjectName: string;
  private static isDisciplineGiven: boolean = false;
  private static isShapeGiven: boolean = false;
  private static isEditMode: boolean = false;
  private static consent = UserConfig.stringEmpty;
  private static content = UserConfig.stringEmpty;
  private static preselectedDiscipline = UserConfig.stringEmpty;
  private static possibleCommonProperties = [
    'productType',
    'type',
    'productLine',
    'manufacturerName',
    'diameter1Description',
    'diameter1',
    'diameter2Description',
    'diameter2',
    'diameter3Description',
    'diameter3',
  ];

  public static showBendablePipes = 'ShowBendablePipes';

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
    return 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImtpZCI6IjEifQ.eyJpc3MiOiJodHRwczovL3N0YWdlLmlkLnRyaW1ibGVjbG91ZC5jb20iLCJleHAiOjE2NjE0MzA0NDYsIm5iZiI6MTY2MTQyNjg0NiwiaWF0IjoxNjYxNDI2ODQ2LCJqdGkiOiI0YjhiZGI3YzE2YTg0OGY1OWY4Yzk4NDNjM2IxZWYyOSIsImp3dF92ZXIiOjIsInN1YiI6IjM0MGE5NDA5LWVhNjAtNDY2NS05ZmU1LTMyODUwNDhiNjkzMSIsImlkZW50aXR5X3R5cGUiOiJ1c2VyIiwiYW1yIjpbImZlZGVyYXRlZCIsIm9rdGFfdHJpbWJsZSIsIm1mYSJdLCJhdXRoX3RpbWUiOjE2NjE0MTU4NzAsImF6cCI6IjJiMTYzYWRlLWVlYWItNGEzOS1hZjk4LTY1M2IyOTYxN2QzYiIsImF1ZCI6WyIyYjE2M2FkZS1lZWFiLTRhMzktYWY5OC02NTNiMjk2MTdkM2IiXSwic2NvcGUiOiJUZWtsYU1lcFRlc3RBcHBfdjI6YWxsIiwiZGF0YV9yZWdpb24iOiJ1cyJ9.NeyqinlphVHvA1m5XFIAIWAwRDTmwJBe3SkVHQFnHB0e1Ir4Z4GGvvoltt4BKO6PptJdoi4izKQew_DbQkAE6bnRxZx5i_2QCIx3M-8bul0plOpRZc3IL049c-fWDHqCWJklKnjkmhWqUOEKl_3njf1-qz8WC5PwKP9iJEDZl0CgEiG5emDDjsRLrjzwf7sNJyJ3lw8zaSXjWoVjpEa-JVR6zVmU8B3BtnPhCdTZ3MIdMWXNjQM24qHRGCxv7AKKT8GfGmxfXELoJTM5aAv97G3wByKKgxVRZ5e4Kqfj3ybpl7yLd3Z4U6YwBNLbea2u_ZAeOe2MeDnZlwVYn2OuKA';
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

  static resetEditTrimbleId() {
    this.editTrimbleId = UserConfig.stringEmpty;
  }

  static resetPreselectedComponentGroup() {
    this.preselectedComponentGroup = UserConfig.stringEmpty;
  }

  static resetPreselectedProductType() {
    this.preselectedProductType = UserConfig.stringEmpty;
  }

  static setBoundObject(params: URL): string {
    this.getParametersFromURL(params);
    if (window[this.inputObjectName]) {
      this.getParametersFromBoundObject();
    } else {
      this.initializeParameters();
    }
    this.mapCommonPropertiesProductType();

    return this.resultBoundObjectName;
  }

  /**
   * Get the Parameters from the URL
   * @param params URL paramter
   */
  private static getParametersFromURL(params: URL): void {
    const showbendablepipes = 'showbendablepipes';
    const inputObjectParameter = 'input_object_name';
    const e2eTrimbleId = 'e2etrimbleid';
    const e2eAccessToken = 'e2etoken';
    const openMode = 'openmode';
    const preselectedProductType = 'producttype';
    const preselectedComponentGroup = 'componentgroup';
    const editmode = 'editmode';

    this.inputObjectName = params.searchParams.get(inputObjectParameter)
      ? params.searchParams.get(inputObjectParameter)
      : UserConfig.stringEmpty;

    this.openMode = params.searchParams.get(openMode)
      ? params.searchParams.get(openMode).toString().toLowerCase()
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

    this.commonProperties = {};

    for (const property of this.possibleCommonProperties) {
      if (params.searchParams.get(property)) {
        this.commonProperties[property] = params.searchParams.get(property);
      }
    }

    this.featureFlags = {};

    this.isEditMode = params.searchParams.get(editmode) === 'true';

    this.consent = 'false';

    this.content = undefined;

    this.preselectedDiscipline = undefined;

    if (params.searchParams.get(showbendablepipes)) {
      this.featureFlags[UserConfig.showBendablePipes] = params.searchParams.get(showbendablepipes) === 'true';
    }
  }

  /**
   * maps common properties product type
   */
  private static mapCommonPropertiesProductType() {
    for (const [key, _] of Object.entries(this.commonProperties)) {
      const property = this.commonProperties[key].toLowerCase();
      if (key === 'productType') {
        if (property.includes('elbow')) {
          this.commonProperties[key] = 'elbow';
        } else if (property.includes('reducer')) {
          this.commonProperties[key] = 'reducer';
        }
      }
    }
  }

  /**
   * Get the parameters from the bound object
   */
  private static getParametersFromBoundObject(): void {
    const wpfTrimbleId = 'trimbleID';
    const wpfAccessToken = 'accessToken';
    const wpfOpenModeUrlParam = 'openMode';
    const wpfResultBoundObjectName = 'resultBoundObjectName';
    const wpfFeatureFlags = 'featureFlags';
    const wpfCommonProperties = 'commonProperties';
    const wpfIsEditMode = 'isEditMode';
    const preselectedProductType = 'preselectedProductType';
    const preselectedComponentGroup = 'preselectedComponentGroup';
    const wpfDataCollectionConsent = 'consent';
    const wpfContentJson = 'contentJson';
    const wpfPreselectedDiscipline = 'preselectedDiscipline';

    this.openMode =
      window[this.inputObjectName][wpfOpenModeUrlParam] && window[this.inputObjectName][wpfOpenModeUrlParam].toString()
        ? window[this.inputObjectName][wpfOpenModeUrlParam].toString().toLowerCase()
        : OpenMode.ForFlowpaths;

    this.isDisciplineGiven =
      !!window[this.inputObjectName][this.wpfDisciplineUrlParam] &&
      !!window[this.inputObjectName][this.wpfDisciplineUrlParam].toString();

    this.discipline = this.isDisciplineGiven
      ? window[this.inputObjectName][this.wpfDisciplineUrlParam].toString().toLowerCase()
      : undefined;

    this.isShapeGiven =
      !!window[this.inputObjectName][this.wpfShapeUrlParam] &&
      !!window[this.inputObjectName][this.wpfShapeUrlParam].toString();

    this.shape = this.isShapeGiven
      ? window[this.InputObjectName][this.wpfShapeUrlParam].toString().toLowerCase()
      : undefined;

    this.accessToken = window[this.inputObjectName][wpfAccessToken]
      ? window[this.inputObjectName][wpfAccessToken]
      : undefined;

    this.editTrimbleId = window[this.inputObjectName][wpfTrimbleId]
      ? window[this.inputObjectName][wpfTrimbleId]
      : undefined;

    this.preselectedProductType = window[this.inputObjectName][preselectedProductType]
      ? window[this.inputObjectName][preselectedProductType]
      : undefined;

    this.preselectedComponentGroup = window[this.inputObjectName][preselectedComponentGroup]
      ? window[this.inputObjectName][preselectedComponentGroup]
      : undefined;

    this.resultBoundObjectName = window[this.inputObjectName][wpfResultBoundObjectName]
      ? window[this.inputObjectName][wpfResultBoundObjectName]
      : undefined;

    this.featureFlags = window[this.inputObjectName][wpfFeatureFlags]
      ? JSON.parse(window[this.inputObjectName][wpfFeatureFlags])
      : {};

    this.commonProperties = window[this.inputObjectName][wpfCommonProperties]
      ? JSON.parse(window[this.inputObjectName][wpfCommonProperties])
      : {};

    this.isEditMode = window[this.inputObjectName][wpfIsEditMode] ? window[this.inputObjectName][wpfIsEditMode] : false;

    this.consent = window[this.inputObjectName][wpfDataCollectionConsent]
      ? window[this.inputObjectName][wpfDataCollectionConsent]
      : this.stringEmpty;

    this.content = window[this.InputObjectName][wpfContentJson]
      ? window[this.InputObjectName][wpfContentJson]
      : undefined;

    this.preselectedDiscipline = window[this.InputObjectName][wpfPreselectedDiscipline]
      ? window[this.InputObjectName][wpfPreselectedDiscipline]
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
