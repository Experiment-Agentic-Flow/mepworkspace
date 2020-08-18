import { TestBed } from '@angular/core/testing';
import { AptrinsicService } from './aptrinsic.service';
import { GainsightConfigService } from './GainsightConfigService';
import { GainsightUser, GainsightAccount } from '../models/gainsight-models';

describe('Aptrinsic Service', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [{ provide: GainsightConfigService, useValue: {} }]
    })
  );

  it('should be created', () => {
    const service: AptrinsicService = TestBed.get(AptrinsicService);
    expect(service).toBeTruthy();
  });

  it('should call window track', () => {
    const aptrinsicService: AptrinsicService = TestBed.get(AptrinsicService);
    window['aptrinsic'] = () => {};
    const aptrinsicSpy = spyOn(window as any, 'aptrinsic').and.callFake(() => {});

    aptrinsicService.aptrinsicTrack(<any>{}, <any>{});

    expect(aptrinsicSpy).toHaveBeenCalledWith('track', <any>{}, <any>{});
  });

  it('should call window identify', () => {
    const aptrinsicService: AptrinsicService = TestBed.get(AptrinsicService);
    window['aptrinsic'] = () => {};
    const aptrinsicSpy = spyOn(window as any, 'aptrinsic').and.callFake(() => {});
    const userFields = new GainsightUser();
    const accountFields = new GainsightAccount();

    aptrinsicService.aptrinsicIdentify(userFields, accountFields);

    expect(aptrinsicSpy).toHaveBeenCalledWith('identify', userFields, accountFields);
  });

  describe('initialize gainsight', () => {
    it('should provide an aptrinsic initialization function when the function does not already exist', () => {
      const aptrinsicService: AptrinsicService = TestBed.get(AptrinsicService);
      //window['aptrinsic'] = () => {};
      //const aptrinsicSpy = spyOn(window as any, 'aptrinsic').and.callFake(() => {});

      aptrinsicService.initializeGainsight();

      expect(window['aptrinsic']).toBeDefined();
    });

    it('should set the product key', () => {
      const config = TestBed.get(GainsightConfigService);
      config.productKey = 'product-key';
      const aptrinsicService: AptrinsicService = TestBed.get(AptrinsicService);
      //window['aptrinsic'] = () => {};
      //const aptrinsicSpy = spyOn(window as any, 'aptrinsic').and.callFake(() => {});

      aptrinsicService.initializeGainsight();

      expect(window['aptrinsic'].p).toEqual('product-key');
    });

    it('should inject the correctly configured gainsight script tag', () => {
      const config = TestBed.get(GainsightConfigService);
      config.productKey = 'product-key';
      const aptrinsicService: AptrinsicService = TestBed.get(AptrinsicService);

      // tslint:disable-next-line: deprecation
      spyOn(document, 'createElement').and.returnValue(<any>{ src: '', type: '', async: false });
      const pageElement = { appendChild: jasmine.createSpy('appendChild') };
      spyOn(document, 'getElementsByTagName').and.returnValue(<any>[pageElement]);
      aptrinsicService.initializeGainsight();

      expect(pageElement.appendChild).toHaveBeenCalledWith({
        src: 'https://web-sdk.aptrinsic.com/api/aptrinsic.js?a=product-key',
        type: 'text/javascript',
        async: true
      });
    });
  });
});
