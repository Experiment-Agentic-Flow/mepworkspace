/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DataTransformationType, PortalConfigBase, PortalConfigurationManager } from './portal-configuration';

describe('PortalConfigurationManager', () => {
  let portalConfigurationManager: PortalConfigurationManager;
  beforeEach(() => {
    portalConfigurationManager = new PortalConfigurationManager();
  });

  it('Get config should get the correct properties', () => {
    window['inputDataBoundObject'] = {};
    const spy = spyOn(portalConfigurationManager as any, 'getProperty');

    spy.withArgs('accessToken', DataTransformationType.Default).and.returnValue('acTest');
    spy.withArgs('consent', DataTransformationType.Default).and.returnValue('consentTest');
    spy.withArgs('featureFlags', DataTransformationType.JsonParse).and.returnValue({ ff: true });

    var result = portalConfigurationManager.getConfig<PortalConfigBase>({
      accessToken: DataTransformationType.Default,
      consent: DataTransformationType.Default,
      featureFlags: DataTransformationType.JsonParse,
    });

    expect(result.accessToken).toEqual('acTest');
    expect(result.consent).toEqual('consentTest');
    expect(result.featureFlags).toEqual({ ff: true });
    window['inputDataBoundObject'] = undefined;
  });

  it('Get config should log error when no data input is given', () => {
    const spy = spyOn(console, 'log');
    portalConfigurationManager.getConfig<PortalConfigBase>(undefined);

    expect(spy).toHaveBeenCalledOnceWith('dataInput is null');
  });

  it('Get config should log error when inputObject is not found on window', () => {
    const spy = spyOn(console, 'log');
    portalConfigurationManager.getConfig<PortalConfigBase>({
      accessToken: DataTransformationType.Default,
      consent: DataTransformationType.Default,
      featureFlags: DataTransformationType.JsonParse,
    });

    expect(spy).toHaveBeenCalledOnceWith('Input BoundObject not Found');
  });

  it('Get Property should log error when the get host property thorws exception', () => {
    const spy = spyOn(console, 'log');

    window['inputDataBoundObject'] = {
      getHostProperty: (arg: string) => {
        return arg;
      },
    };
    spyOn(window['inputDataBoundObject'], 'getHostProperty').and.throwError('err');
    (portalConfigurationManager as any).getProperty('test', DataTransformationType.Default);

    expect(spy).toHaveBeenCalledOnceWith("Key test couldn't be set");
    window['inputDataBoundObject'] = undefined;
  });

  it('Get Property should deserialzie the string returned from the getHostProperty method', () => {
    window['inputDataBoundObject'] = {
      getHostProperty: (arg: string) => {
        return arg;
      },
    };
    spyOn(window['inputDataBoundObject'], 'getHostProperty').and.returnValue('{"test":"value"}');
    var result = (portalConfigurationManager as any).getProperty('test', DataTransformationType.JsonParse);

    expect(result.test).toEqual('value');
    window['inputDataBoundObject'] = undefined;
  });
});
