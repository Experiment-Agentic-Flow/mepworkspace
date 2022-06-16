import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LuckinsPriceUpdateService } from './luckins-price-update.service';
import { LuckinsConfig } from '../config/luckins.config';
import { LuckinsHttpClientService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { of, throwError } from 'rxjs';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';

const logsFacade: LogsFacade = <any>{
  saveLog() {},
};

describe('LuckinsPriceUpdateService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        LuckinsPriceUpdateService,
        { provide: LuckinsConfig, useValue: {} },
        { provide: LuckinsHttpClientService, useValue: {} },
        { provide: LogsFacade, useFactory: () => logsFacade },
      ],
    })
  );

  describe('checkForPriceUpdate', () => {
    it('should provide price updates from the Luckins API for the specified items', () => {
      const config = TestBed.inject(LuckinsConfig) as LuckinsConfig;
      config.luckinsURI = 'https://dev-luckinsserviceTest';

      const checkForPriceUpdateUri = config.luckinsURI + '/luckins/checkForPriceUpdate';
      const luckinsHttpMock = TestBed.inject(LuckinsHttpClientService) as LuckinsHttpClientService;
      luckinsHttpMock.post = jasmine
        .createSpy('post')
        .withArgs(checkForPriceUpdateUri, [{ tsiItemCode: '1234' }])
        .and.returnValue(
          of([
            {
              tsiItemCode: '1234',
              price: 10.5,
            },
          ])
        );

      const subject = TestBed.inject(LuckinsPriceUpdateService) as LuckinsPriceUpdateService;

      let priceUpdatesResult = [];
      subject.checkForPriceUpdate(<any>[{ tsiItemCode: '1234' }]).subscribe((result) => (priceUpdatesResult = result));

      expect(priceUpdatesResult).toEqual([
        {
          tsiItemCode: '1234',
          price: 10.5,
        },
      ]);
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const config = TestBed.inject(LuckinsConfig) as LuckinsConfig;
      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const subject: LuckinsPriceUpdateService = TestBed.inject(LuckinsPriceUpdateService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const pricedItems = <any>[{}];
      const checkForPriceUpdateUri = config.luckinsURI + '/luckins/checkForPriceUpdate';

      const luckinsHttpMock = TestBed.inject(LuckinsHttpClientService) as LuckinsHttpClientService;
      const errorMessage = { message: 'Server error' };
      luckinsHttpMock.post = jasmine
        .createSpy('post')
        .withArgs(checkForPriceUpdateUri, pricedItems)
        .and.returnValue(throwError(errorMessage));

      const errors = [];
      subject.checkForPriceUpdate(pricedItems).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      expect(errors.length).toEqual(1);
      expect(handleErrorSpy).toHaveBeenCalledWith(
        `get Luckins checkForPriceUpdate failed: ${errorMessage.message}`,
        'error'
      );
    });
  });

  describe('applyPriceUpdate', () => {
    it('should post the items with price updates for an estimate', () => {
      const config = TestBed.inject(LuckinsConfig) as LuckinsConfig;
      config.pricingUpdateURI = 'http://priceupdate.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: LuckinsPriceUpdateService = TestBed.inject(LuckinsPriceUpdateService);

      const estimateId = 'esti1234';
      const priceItemsToUpdate = <any>{};

      subject.applyPriceUpdate(estimateId, priceItemsToUpdate).subscribe();

      const priceUpdateRequestMock = httpTestingController.expectOne(
        config.pricingUpdateURI + '/PriceUpdate/luckins/' + estimateId,
        priceItemsToUpdate
      );

      expect(priceUpdateRequestMock.request.method).toEqual('POST');
      expect(priceUpdateRequestMock.request.url).toEqual(
        config.pricingUpdateURI + '/PriceUpdate/luckins/' + estimateId
      );
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const config = TestBed.inject(LuckinsConfig) as LuckinsConfig;
      config.pricingUpdateURI = 'http://priceupdate.service';
      const subject: LuckinsPriceUpdateService = TestBed.inject(LuckinsPriceUpdateService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const estimateId = <any>String;
      const priceItemsToUpdate = <any>{};
      const pricingUpdateURI = config.pricingUpdateURI + '/PriceUpdate/luckins/' + estimateId;

      const errors = [];
      subject.applyPriceUpdate(estimateId, priceItemsToUpdate).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const priceUpdateRequestMock = httpTestingController.expectOne(pricingUpdateURI, priceItemsToUpdate);
      const message = 'Server Error';
      const code = 500;
      priceUpdateRequestMock.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(priceUpdateRequestMock.request.method).toEqual('POST');
      expect(priceUpdateRequestMock.request.url).toEqual(pricingUpdateURI);

      const expectedError = `Http failure response for ${pricingUpdateURI}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(
        `apply price updates for Luckins items failed: ${expectedError}`,
        'error'
      );
    });
  });
});
