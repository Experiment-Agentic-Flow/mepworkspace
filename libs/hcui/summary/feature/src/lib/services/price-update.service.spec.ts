import { TestBed, waitForAsync } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  EstimateLineItemPriceUpdate,
  EstimateLineItemSummaryService,
  SummaryFacade,
} from '@hcworkspace/hcui/summary/data-access';
import { LuckinsItemPriceUpdate, LuckinsPriceUpdateService } from '@hcworkspace/hcui/legacy/luckinsmodule';
import { EMPTY, of, throwError } from 'rxjs';
import { PriceUpdateService } from './price-update.service';

describe('Notification Service', () => {
  beforeEach(
    waitForAsync(() => {
      const summaryFacadeStub = {
        checkingPriceUpdateForEstimateLineItems() {},
        priceUpdateEstimateLineItemsLoaded() {},
      };

      const luckinsPriceUpdateServiceStub = {
        checkForPriceUpdate() {
          return EMPTY;
        },
      };

      const estimateLineItemSummaryServiceStub = {
        getEstimateLineItemsForPriceUpdate() {
          return EMPTY;
        },
      };

      TestBed.configureTestingModule({
        providers: [
          PriceUpdateService,
          { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
          { provide: LuckinsPriceUpdateService, useFactory: () => luckinsPriceUpdateServiceStub },
          { provide: EstimateLineItemSummaryService, useFactory: () => estimateLineItemSummaryServiceStub },
        ],
      });
    })
  );

  it('should create', () => {
    const fixture = TestBed.inject(PriceUpdateService);
    expect(fixture).toBeTruthy();
  });

  describe('checkForPriceUpdate', () => {
    it('should empty updated price estimate line items while estimateId is undefined', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      spyOn(summaryFacade, 'priceUpdateEstimateLineItemsLoaded');

      const priceUpdateService = TestBed.inject(PriceUpdateService);
      priceUpdateService.checkForPriceUpdate(undefined, [Catalog.Luckins.toString()]);

      expect(summaryFacade.priceUpdateEstimateLineItemsLoaded).toHaveBeenCalledWith([]);
    });

    it('should empty updated price estimate line items while catalogs is empty', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      spyOn(summaryFacade, 'priceUpdateEstimateLineItemsLoaded');

      const priceUpdateService = TestBed.inject(PriceUpdateService);
      priceUpdateService.checkForPriceUpdate('1', []);

      expect(summaryFacade.priceUpdateEstimateLineItemsLoaded).toHaveBeenCalledWith([]);
    });

    it('should empty updated price estimate line items while throwing error on getting estimate line items for price update', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      spyOn(summaryFacade, 'priceUpdateEstimateLineItemsLoaded');
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getEstimateLineItemsForPriceUpdate').and.returnValue(throwError('error'));

      const priceUpdateService = TestBed.inject(PriceUpdateService);
      priceUpdateService.checkForPriceUpdate('1', [Catalog.Luckins.toString()]);

      expect(summaryFacade.priceUpdateEstimateLineItemsLoaded).toHaveBeenCalledWith([]);
    });

    it('should empty updated price estimate line items while throwing error on checking luckins price update', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      spyOn(summaryFacade, 'priceUpdateEstimateLineItemsLoaded');
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getEstimateLineItemsForPriceUpdate').and.returnValue(
        of([
          <EstimateLineItemPriceUpdate>{
            itemId: '1',
            catalog: Catalog.Luckins.toString(),
            unitPrice: 20,
          },
        ])
      );
      const luckinsPriceUpdateService = TestBed.inject(LuckinsPriceUpdateService);
      spyOn(luckinsPriceUpdateService, 'checkForPriceUpdate')
        .withArgs([{ tsiItemCode: '1', price: 20 } as LuckinsItemPriceUpdate])
        .and.returnValue(throwError('error'));
      const priceUpdateService = TestBed.inject(PriceUpdateService);
      priceUpdateService.checkForPriceUpdate('1', [Catalog.Luckins.toString()]);

      expect(summaryFacade.priceUpdateEstimateLineItemsLoaded).toHaveBeenCalledWith([]);
    });

    it('should empty updated price estimate line items when there is no estimate line items for price update', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      spyOn(summaryFacade, 'priceUpdateEstimateLineItemsLoaded');
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getEstimateLineItemsForPriceUpdate').and.returnValue(of(undefined));

      const priceUpdateService = TestBed.inject(PriceUpdateService);
      priceUpdateService.checkForPriceUpdate('1', [Catalog.Luckins.toString()]);

      expect(summaryFacade.priceUpdateEstimateLineItemsLoaded).toHaveBeenCalledWith([]);
    });

    it('should set updated price estimate line items', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      spyOn(summaryFacade, 'priceUpdateEstimateLineItemsLoaded');
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getEstimateLineItemsForPriceUpdate').and.returnValue(
        of([
          <EstimateLineItemPriceUpdate>{
            itemId: '1',
            catalog: Catalog.Luckins.toString(),
            unitPrice: 20,
            sizeString: '1',
          },
        ])
      );
      const luckinsPriceUpdateService = TestBed.inject(LuckinsPriceUpdateService);
      spyOn(luckinsPriceUpdateService, 'checkForPriceUpdate')
      .withArgs([{ tsiItemCode: '1', price: 20 } as LuckinsItemPriceUpdate])
      .and.returnValue(
        of([
          {
            tsiItemCode: '1',
            price: 30,
            priceQuantity: 1,
            priceEffectiveDate: undefined,
            labor: 20,
          },
        ])
        );

      const priceUpdateService = TestBed.inject(PriceUpdateService);
      priceUpdateService.checkForPriceUpdate('1', [Catalog.Luckins.toString()]);

      expect(summaryFacade.priceUpdateEstimateLineItemsLoaded).toHaveBeenCalledWith([
        {
          itemId: '1',
          unitPrice: 30,
          labor: 20,
          priceLaborUnit: 1,
          priceLaborUnitDisplayValue: '1',
          catalog: Catalog.Luckins.toString(),
          sizeString: '1',
        },
      ]);
    });
  });
});
