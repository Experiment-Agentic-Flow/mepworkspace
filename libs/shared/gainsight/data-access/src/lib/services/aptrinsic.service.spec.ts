import { TestBed } from '@angular/core/testing';
import { AptrinsicService } from './aptrinsic.service';
import { GainsightConfigService } from '../config/gainsight.config';
import { GainsightUser, GainsightAccount } from '@hcworkspace/shared/gainsight/model';

describe('Aptrinsic Service', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [{ provide: GainsightConfigService, useValue: {} }],
    })
  );

  it('should be created', () => {
    const service: AptrinsicService = TestBed.inject(AptrinsicService);
    expect(service).toBeTruthy();
  });

  it('should call window track', () => {
    const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
    window['aptrinsic'] = () => {};
    const aptrinsicSpy = spyOn(window as any, 'aptrinsic').and.callFake(() => {});
    aptrinsicService.initializeGainsight();

    aptrinsicService.aptrinsicTrack(<any>{}, <any>{});

    expect(aptrinsicSpy).toHaveBeenCalledWith('track', <any>{}, <any>{});
  });

  it('should NOT track when gainsight has not been initialised', () => {
    const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
    window['aptrinsic'] = undefined;

    aptrinsicService.aptrinsicTrack(<any>{}, <any>{});

    expect(window['aptrinsic']).toBeUndefined();
  });

  it('should call window bot', () => {
    const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
    window['aptrinsic'] = () => {};
    const aptrinsicSpy = spyOn(window as any, 'aptrinsic').and.callFake(() => {});
    aptrinsicService.initializeGainsight();

    aptrinsicService.aptrinsicBot(<any>{}, <any>{});

    expect(aptrinsicSpy).toHaveBeenCalledWith('bot', <any>{}, <any>{});
  });

  it('should NOT call window bot when gainsight has not been initialised', () => {
    const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
    window['aptrinsic'] = undefined;

    aptrinsicService.aptrinsicBot(<any>{}, <any>{});

    expect(window['aptrinsic']).toBeUndefined();
  });

  it('should call window identify', () => {
    const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
    window['aptrinsic'] = () => {};
    const aptrinsicSpy = spyOn(window as any, 'aptrinsic').and.callFake(() => {});
    aptrinsicService.initializeGainsight();

    const userFields = new GainsightUser();
    const accountFields = new GainsightAccount();
    aptrinsicService.aptrinsicIdentify(userFields, accountFields);

    expect(aptrinsicSpy).toHaveBeenCalledWith('identify', userFields, accountFields);
  });

  it('should NOT call window identify when gainsight has not been initialised', () => {
    const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
    window['aptrinsic'] = undefined;

    const userFields = new GainsightUser();
    const accountFields = new GainsightAccount();

    aptrinsicService.aptrinsicIdentify(userFields, accountFields);

    expect(window['aptrinsic']).toBeUndefined();
  });

  describe('initialize gainsight', () => {
    it('should provide an aptrinsic initialization function when not initialized', () => {
      window['aptrinsic'] = undefined;
      const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
      aptrinsicService.apiUri = 'http://aptrinsic-uri';

      // Act
      aptrinsicService.initializeGainsight();

      // Assert
      expect(window['aptrinsic']).toBeDefined();
    });

    it('should set the an array of params when the aptrinsic initialization function is executed', () => {
      window['aptrinsic'] = undefined;
      const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
      aptrinsicService.apiUri = 'http://aptrinsic-uri';

      // Act
      aptrinsicService.initializeGainsight();
      window['aptrinsic']();

      expect(window['aptrinsic'].q).toEqual([jasmine.any(Object)]);
    });

    it('should set the product key on the aptrinsic', () => {
      const config = TestBed.inject(GainsightConfigService);
      config.productKey = 'product-key';
      const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
      aptrinsicService.apiUri = 'http://aptrinsic-uri';

      // Act
      aptrinsicService.initializeGainsight();

      // Assert
      expect(window['aptrinsic'].p).toEqual('product-key');
    });

    it('should inject the correctly configured gainsight script tag', () => {
      const config = TestBed.inject(GainsightConfigService);
      config.productKey = 'product-key';
      const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
      aptrinsicService.apiUri = 'http://aptrinsic-uri';

      // tslint:disable-next-line: deprecation
      spyOn(document, 'createElement').and.returnValue(<any>{ src: '', type: '', async: false });
      const pageElement = { appendChild: jasmine.createSpy('appendChild') };
      spyOn(document, 'getElementsByTagName').and.returnValue(<any>[pageElement]);

      // Act
      aptrinsicService.initializeGainsight();

      // Assert
      expect(pageElement.appendChild).toHaveBeenCalledWith({
        src: 'http://aptrinsic-uri/aptrinsic.js?a=product-key',
        type: 'text/javascript',
        async: true,
      });
    });
  });
});
