import { TestBed } from '@angular/core/testing';
import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/platform/gainsight/model';
import { AptrinsicService } from './aptrinsic.service';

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
    const aptrinsicSpy = jest
      .spyOn(
        window as unknown as { aptrinsic: (action: string, event: object, properties: object) => void },
        'aptrinsic'
      )
      .mockImplementation(() => {});
    aptrinsicService.initializeGainsight('product-key');

    const event = { eventName: 'testEvent' };
    const properties = { property1: 'value1' };

    aptrinsicService.aptrinsicTrack(event, properties);

    expect(aptrinsicSpy).toHaveBeenCalledWith('track', event, properties);
  });

  it('should NOT track when gainsight has not been initialised', () => {
    const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
    window['aptrinsic'] = undefined;

    const event = { eventName: 'testEvent' };
    const properties = { property1: 'value1' };

    aptrinsicService.aptrinsicTrack(event, properties);

    expect(window['aptrinsic']).toBeUndefined();
  });

  it('should call window kcb', () => {
    const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
    window['aptrinsic'] = () => {};
    const aptrinsicSpy = jest
      .spyOn(
        window as unknown as { aptrinsic: (action: string, event: object, properties: object) => void },
        'aptrinsic'
      )
      .mockImplementation(() => {});

    aptrinsicService.initializeGainsight('api-url', 'product-key');

    aptrinsicService.aptrinsicBot({}, {});

    expect(aptrinsicSpy).toHaveBeenCalledWith('kcb', {}, {});
  });

  it('should NOT call window bot when gainsight has not been initialised', () => {
    const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
    window['aptrinsic'] = undefined;

    const event = { eventName: 'testEvent' };
    const properties = { property1: 'value1' };

    aptrinsicService.aptrinsicTrack(event, properties);

    expect(window['aptrinsic']).toBeUndefined();
  });

  it('should call window identify', () => {
    const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
    window['aptrinsic'] = () => {};
    const aptrinsicSpy = jest
      .spyOn(
        window as unknown as { aptrinsic: (action: string, event: object, properties: object) => void },
        'aptrinsic'
      )
      .mockImplementation(() => {});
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

      expect(window['aptrinsic'].q).toEqual([expect.any(Object)]);
    });

    it('should set the product key on the aptrinsic and should have fullDomainCookie set on true', () => {
      const productKey = 'product-key';
      const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);

      // Act
      aptrinsicService.initializeGainsight(productKey);

      // Assert
      expect(window['aptrinsic'].p).toEqual(productKey);
      expect(window['aptrinsic'].c).toBeDefined();
      expect(window['aptrinsic'].c.fullDomainCookie).toBeTruthy();
    });

    it('should inject the correctly configured gainsight script tag', () => {
      const productKey = 'product-key';
      const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);

      jest.spyOn(document, 'createElement').mockReturnValue(<any>{ src: '', type: '', async: false });
      const pageElement = { appendChild: jest.fn() } as any;
      jest.spyOn(document, 'getElementsByTagName').mockReturnValue(<any>[pageElement]);

      // Act
      aptrinsicService.initializeGainsight(productKey);

      // Assert
      expect(pageElement.appendChild).toHaveBeenCalledWith(
        expect.objectContaining({
          src: `https://web-sdk.aptrinsic.com/api/aptrinsic.js?a=${productKey}`,
          type: 'text/javascript',
          async: true,
        })
      );
    });
  });

  describe('aptrinsicSetGlobalContext', () => {
    it('should call window set globalContext', () => {
      const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
      window['aptrinsic'] = () => {};
      const aptrinsicSpy = jest
        .spyOn(
          window as unknown as { aptrinsic: (action: string, event: object, properties: object) => void },
          'aptrinsic'
        )
        .mockImplementation(() => {});

        const context = { foo: 'bar' };
        aptrinsicService.aptrinsicSetGlobalContext(context);

        expect(aptrinsicSpy).toHaveBeenCalledWith('set', 'globalContext', context);
    });

    it('should NOT call window set globalContext when gainsight has not been initialised', () => {
      const aptrinsicService: AptrinsicService = TestBed.inject(AptrinsicService);
      window['aptrinsic'] = undefined;

      const context = { foo: 'bar' };
      aptrinsicService.aptrinsicSetGlobalContext(context);

      expect(window['aptrinsic']).toBeUndefined();
    });
  });
});
