import { TestBed } from '@angular/core/testing';
import { AptrinsicService } from './aptrinsic.service';
import { GainsightUser, GainsightAccount } from '@hcworkspace/shared/platform/gainsight/model';

describe('Aptrinsic Service', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [AptrinsicService],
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
    aptrinsicService.initializeGainsight('product-key');

    aptrinsicService.aptrinsicTrack(<any>{}, <any>{});

    expect(aptrinsicSpy).toHaveBeenCalledWith('track', <any>{}, <any>{});
  });

  it('should NOT track when gainsight has not been initialised', () => {
    const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
    window['aptrinsic'] = undefined;

    aptrinsicService.aptrinsicTrack(<any>{}, <any>{});

    expect(window['aptrinsic']).toBeUndefined();
  });

  it('should call window kcb', () => {
    const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
    window['aptrinsic'] = () => {};
    const aptrinsicSpy = spyOn(window as any, 'aptrinsic').and.callFake(() => {});
    aptrinsicService.initializeGainsight('api-url', 'product-key');

    aptrinsicService.aptrinsicBot(<any>{}, <any>{});

    expect(aptrinsicSpy).toHaveBeenCalledWith('kcb', <any>{}, <any>{});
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
    aptrinsicService.initializeGainsight('product-key');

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

      // Act
      aptrinsicService.initializeGainsight('product-key');

      // Assert
      expect(window['aptrinsic']).toBeDefined();
    });

    it('should set the an array of params when the aptrinsic initialization function is executed', () => {
      window['aptrinsic'] = undefined;
      const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);

      // Act
      aptrinsicService.initializeGainsight('product-key');
      window['aptrinsic']();

      expect(window['aptrinsic'].q).toEqual([jasmine.any(Object)]);
    });

    it(`should set the product key on the aptrinsic and shouldn't set any options`, () => {
      const productKey = 'product-key';
      const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);

      // Act
      aptrinsicService.initializeGainsight(productKey);

      // Assert
      expect(window['aptrinsic'].p).toEqual(productKey);
      expect(window['aptrinsic'].c).toBeUndefined();
    });

    it('should inject the correctly configured gainsight script tag', () => {
      const productKey = 'product-key';
      const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);

      spyOn(document, 'createElement').and.returnValue(<any>{ src: '', type: '', async: false });
      const pageElement = { appendChild: jasmine.createSpy('appendChild') };
      spyOn(document, 'getElementsByTagName').and.returnValue(<any>[pageElement]);

      // Act
      aptrinsicService.initializeGainsight(productKey);

      // Assert
      expect(pageElement.appendChild).toHaveBeenCalledWith({
        src: `https://web-sdk.aptrinsic.com/api/aptrinsic.js?a=${productKey}`,
        type: 'text/javascript',
        async: true,
      });
    });

    it('should set the options on the aptrinsic', () => {
      const productKey = 'product-key';
      const options = { fullDomainCookie: true };
      const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);

      aptrinsicService.initializeGainsight(productKey, null, options);

      expect(window['aptrinsic'].c).toEqual(options);
    });

  });
});
