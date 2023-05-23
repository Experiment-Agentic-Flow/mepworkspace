/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { using } from 'jasmine-test-cases';
import { TestBed } from '@angular/core/testing';
import { OpenMode, UserConfig } from './user-config';
import { DataTransformationType, PortalConfigBase } from './portal-configuration';

let userConfig: any;

describe('UserConfig', () => {
  beforeEach(() => {
    userConfig = TestBed.configureTestingModule({
      providers: [UserConfig],
    }).get(UserConfig);
    UserConfig.resetParametersToDefault();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('Create provider', () => {
    expect(userConfig).toBeDefined();
  });

  using
    .cases(
      [
        {
          accessToken: 'testToken',
          resultBoundObjectName: 'testBoundObject',
          trimbleID: 'testTrimbleID',
          openModeDescription: 'forflowpaths',
          preselectedComponentGroup: 'testPreselectedComponentGroup',
          preselectedProductType: 'testPreselectedProductType',
          discipline: 'testDiscipline',
          shape: 'testShape',
          isEditMode: true,
          featureFlags: '{"test":true}',
          commonProperties: '{"productLine":"SANHA Therm"}',
          consent: 'true',
          contentJson: 'testContent',
          preselectedDiscipline: 'testDiscipline',
        },
        'testToken',
        'testBoundObject',
        'testTrimbleID',
        'forflowpaths',
        'testPreselectedComponentGroup',
        'testPreselectedProductType',
        'testdiscipline',
        'testshape',
        { test: true },
        { productLine: 'SANHA Therm' },
        'inputObject',
        true,
        true,
        true,
        'true',
        undefined,
        undefined,
      ],
      [
        {
          accessToken: 'testToken',
          resultBoundObjectName: 'testBoundObject',
          trimbleID: 'testTrimbleID',
          openModeDescription: 'forfittings',
          preselectedComponentGroup: 'testPreselectedComponentGroup',
          preselectedProductType: 'testPreselectedProductType',
          discipline: 'testDiscipline',
          shape: 'testShape',
          isEditMode: true,
          featureFlags: '{"test":true}',
          commonProperties: '{"productLine":"SANHA Therm"}',
          consent: 'true',
          contentJson: 'testContent',
          preselectedDiscipline: 'testDiscipline',
        },
        'testToken',
        'testBoundObject',
        'testTrimbleID',
        'forfittings',
        'testPreselectedComponentGroup',
        'testPreselectedProductType',
        'testdiscipline',
        'testshape',
        { test: true },
        { productLine: 'SANHA Therm' },
        'inputObject',
        true,
        true,
        true,
        'true',
        undefined,
        undefined,
      ],
      [
        {
          accessToken: 'testToken',
          resultBoundObjectName: 'testBoundObject',
          trimbleID: 'testTrimbleID',
          openModeDescription: 'forsystems',
          consent: 'true',
          contentJson: 'testContent',
          preselectedDiscipline: 'testDiscipline',
        },
        'testToken',
        'testBoundObject',
        '',
        'forsystems',
        undefined,
        undefined,
        undefined,
        undefined,
        {},
        {},
        'inputObject',
        false,
        false,
        false,
        'true',
        'testContent',
        'testDiscipline',
      ],
      [
        null,
        undefined,
        undefined,
        undefined,
        OpenMode.ForFlowpaths,
        undefined,
        undefined,
        undefined,
        undefined,
        {},
        {},
        'inputObject',
        false,
        false,
        false,
        'false',
        undefined,
        undefined,
      ],
      [
        {},
        undefined,
        undefined,
        undefined,
        OpenMode.ForFlowpaths,
        undefined,
        undefined,
        undefined,
        undefined,
        {},
        {},
        'inputObject',
        false,
        false,
        false,
        '',
        undefined,
        undefined,
      ],
      [
        {},
        undefined,
        undefined,
        undefined,
        OpenMode.ForFlowpaths,
        undefined,
        undefined,
        undefined,
        undefined,
        {},
        {},
        'wrongInputObjectName',
        false,
        false,
        false,
        '',
        undefined,
        undefined,
      ]
    )
    .it(
      'Set parameters',
      (
        inputObject,
        accessToken,
        resultObject,
        trimbleId,
        openMode,
        preselectedComponentGroup,
        preselectedProductType,
        discipline,
        shape,
        featureFlags,
        commonProperties,
        inputObjectName,
        isDisciplineGiven,
        isShapeGiven,
        isEditMode,
        consent,
        content,
        preselectedDiscipline
      ) => {
        const params = new URL('http://test.com/');
        window[inputObjectName] = inputObject;
        params.searchParams.set('input_object_name', inputObjectName);

        const resultObjectName = UserConfig.setBoundObject(params);

        expect(UserConfig.InputObjectName).toEqual(inputObjectName);

        expect(UserConfig.AccessToken).toBe(accessToken);
        expect(UserConfig.ResultBoundObjectName).toBe(resultObject);
        expect(UserConfig.TrimbleIdForEdit).toBe(trimbleId);
        expect(UserConfig.OpenMode).toBe(openMode);
        expect(UserConfig.PreselectedComponentGroup).toBe(preselectedComponentGroup);
        expect(UserConfig.PreselectedProductType).toBe(preselectedProductType);
        expect(UserConfig.Discipline).toBe(discipline);
        expect(UserConfig.Shape).toBe(shape);
        expect(UserConfig.ResultBoundObjectName).toBe(resultObject);
        expect(UserConfig.IsDisciplineGiven).toBe(isDisciplineGiven);
        expect(UserConfig.IsShapeGiven).toBe(isShapeGiven);
        expect(UserConfig.FeatureFlags).toEqual(featureFlags);
        expect(UserConfig.CommonProperties).toEqual(commonProperties);
        expect(resultObjectName).toBe(resultObject);
        expect(UserConfig.StringEmpty).toEqual('');
        expect(UserConfig.IsEditMode).toEqual(isEditMode);
        expect(UserConfig.Consent).toEqual(consent);
        expect(UserConfig.Content).toEqual(content);
        expect(UserConfig.PreselectedDiscipline).toEqual(preselectedDiscipline);
      }
    );

  using
    .cases(
      ['', OpenMode.ForFlowpaths],
      ['forfittings', OpenMode.ForFittings],
      ['forflowpaths', OpenMode.ForFlowpaths],
      ['forequipment', OpenMode.ForEquipment]
    )
    .it('Set open mode from URL', (openMode, expectedOpenMode) => {
      const params = new URL(`http://test.com/?openmode=${openMode}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.OpenMode).toEqual(expectedOpenMode);
    });

  using
    .cases(['', undefined], ['Piping', 'piping'], ['Ventilation', 'ventilation'])
    .it('Set discipline from URL', (discipline, expectedDiscipline) => {
      const params = new URL(`http://test.com/?discipline=${discipline}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.Discipline).toEqual(expectedDiscipline);
    });

  using
    .cases(['', undefined], ['Round', 'round'], ['Rectangular', 'rectangular'])
    .it('Set shape from URL', (shape, expectedShape) => {
      const params = new URL(`http://test.com/?shape=${shape}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.Shape).toEqual(expectedShape);
    });

  using
    .cases(['testTrimbleId', 'testTrimbleId'], ['', undefined])
    .it('Set e2eTrimbleId from URL', (e2eTrimbleId, expectedTrimbleId) => {
      const params = new URL(`http://test.com/?e2etrimbleid=${e2eTrimbleId}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.TrimbleIdForEdit).toEqual(expectedTrimbleId);
    });

  using
    .cases(['componentGroup', 'componentGroup'], ['', undefined])
    .it('Set preselected component group from URL', (componentGroup, expectedComponentGroup) => {
      const params = new URL(`http://test.com/?componentgroup=${componentGroup}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.PreselectedComponentGroup).toEqual(expectedComponentGroup);
    });

  using
    .cases(['productType', 'productType'], ['', undefined])
    .it('Set preselected product type from URL', (productType, expectedProductType) => {
      const params = new URL(`http://test.com/?producttype=${productType}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.PreselectedProductType).toEqual(expectedProductType);
    });

  using
    .cases(['testAccessToken', 'testAccessToken'], ['', undefined])
    .it('Set e2etoken from URL', (e2eAccessToken, expectedAccessToken) => {
      const params = new URL(`http://test.com/?e2etoken=${e2eAccessToken}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.AccessToken).toEqual(expectedAccessToken);
    });

  using
    .cases(['true', true], ['', undefined])
    .it('Set show search bar from URL', (showSearchBar, expectedShowSearchBar) => {
      (UserConfig as any).featureFlags = {};
      const params = new URL(`http://test.com/?showsearchbar=${showSearchBar}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.FeatureFlags[UserConfig.showSearchBar]).toEqual(expectedShowSearchBar);
    });

  using
    .cases(['productType', { productType: 'test' }], ['', {}])
    .it('Set common properties from URL', (property, expectedCommonProperties) => {
      const params = new URL(`http://test.com/?${property}=test`);

      UserConfig.setBoundObject(params);

      expect(UserConfig.CommonProperties).toEqual(expectedCommonProperties);
    });

  using
    .cases(['true', true], ['false', false], ['', false])
    .it('Set edit mode from URL', (editMode, expectedEditMode) => {
      const params = new URL(`http://test.com/?editmode=${editMode}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.IsEditMode).toEqual(expectedEditMode);
    });

  using
    .cases(['true', true], ['false', false], ['', false])
    .it('Set clearCache mode from URL', (clearCache, expectedClearCache) => {
      const params = new URL(`http://test.com/?clearcache=${clearCache}`);
      UserConfig.setBoundObject(params);
      expect(UserConfig.ClearCache).toEqual(expectedClearCache);
    });

  it('resetEditTrimbleId', () => {
    const tirmbleId = 'someTrimbleId';
    (UserConfig as any).editTrimbleId = tirmbleId;
    expect(UserConfig.TrimbleIdForEdit).toEqual(tirmbleId);

    UserConfig.resetEditTrimbleId();

    expect(UserConfig.TrimbleIdForEdit).toEqual(UserConfig.StringEmpty);
  });

  it('resetPreselectedComponentGroup', () => {
    const preselectedComponentGroup = 'someGroup';
    (UserConfig as any).preselectedComponentGroup = preselectedComponentGroup;
    expect(UserConfig.PreselectedComponentGroup).toEqual(preselectedComponentGroup);

    UserConfig.resetPreselectedComponentGroup();

    expect(UserConfig.PreselectedComponentGroup).toEqual(UserConfig.StringEmpty);
  });

  it('resetPreselectedProductType', () => {
    const preselectedProductType = 'someProductType';
    (UserConfig as any).preselectedProductType = preselectedProductType;
    expect(UserConfig.PreselectedProductType).toEqual(preselectedProductType);

    UserConfig.resetPreselectedProductType();

    expect(UserConfig.PreselectedProductType).toEqual(UserConfig.StringEmpty);
  });

  it('set access token', () => {
    const token = 'token';
    (UserConfig as any).AccessToken = token;
    expect(UserConfig.AccessToken).toEqual(token);
    (UserConfig as any).AccessToken = UserConfig.StringEmpty;
  });

  it('set the consent', () => {
    const consent = 'false';
    (UserConfig as any).Consent = consent;
    expect(UserConfig.Consent).toEqual(consent);
    (UserConfig as any).Consent = UserConfig.StringEmpty;
  });

  it('set the content', () => {
    const content = 'mock';
    (UserConfig as any).Content = content;
    expect(UserConfig.Content).toEqual(content);
    (UserConfig as any).Content = UserConfig.StringEmpty;
  });

  it('set the preselectedDiscipline', () => {
    const preselectedDiscipline = 'heating';
    (UserConfig as any).PreselectedDiscipline = preselectedDiscipline;
    expect(UserConfig.PreselectedDiscipline).toEqual(preselectedDiscipline);
    (UserConfig as any).PreselectedDiscipline = UserConfig.StringEmpty;
  });

  it('reset parameters to default', () => {
    UserConfig.resetParametersToDefault();
    expect(UserConfig.OpenMode).toEqual(OpenMode.ForFlowpaths);
    expect(UserConfig.FeatureFlags).toEqual({});
    expect(UserConfig.Consent).toEqual(UserConfig.StringEmpty);
    expect(UserConfig.ResultBoundObjectName).toEqual(UserConfig.StringEmpty);
    expect(UserConfig.IsDisciplineGiven).toEqual(false);
    expect(UserConfig.Discipline).toEqual(UserConfig.StringEmpty);
    expect(UserConfig.IsEditMode).toEqual(false);
    expect(UserConfig.TrimbleIdForEdit).toEqual(UserConfig.StringEmpty);
    expect(UserConfig.PreselectedProductType).toEqual(UserConfig.StringEmpty);
    expect(UserConfig.PreselectedComponentGroup).toEqual(UserConfig.StringEmpty);
    expect(UserConfig.CommonProperties).toEqual({});
    expect(UserConfig.IsShapeGiven).toEqual(false);
    expect(UserConfig.Shape).toEqual(UserConfig.StringEmpty);
    expect(UserConfig.Content).toEqual(UserConfig.StringEmpty);
    expect(UserConfig.PreselectedDiscipline).toEqual(UserConfig.StringEmpty);
  });

  it('set portalConfig', () => {
    const portalConfig: PortalConfigBase = {
      accessToken: 'token',
      consent: 'true',
      featureFlags: null,
    };
    UserConfig.setPortalConfig(portalConfig);
    expect(UserConfig.getPortalConfig()).toEqual(portalConfig);
    expect(UserConfig.BasePortalConfig).toEqual(portalConfig);
    UserConfig.setPortalConfig(undefined);
  });

  it('set comunication config', () => {
    window['inputDataBoundObject'] = {
      getHostProperty: (arg: string) => {
        return arg;
      },
    };
    const expectedResult: any = {
      accessToken: 'accessToken',
      consent: 'consent',
      featureFlags: 'featureFlags',
    };
    UserConfig.setCommunicationConfig(new URL('http://url.com'), {
      accessToken: DataTransformationType.Default,
      consent: DataTransformationType.Default,
      featureFlags: DataTransformationType.JsonParse,
    });
    expect(UserConfig.getPortalConfig()).toEqual(expectedResult);
    window['inputDataBoundObject'] = undefined;
  });
});
