import { TestBed } from '@angular/core/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { SummaryEffects } from './summary.effects';
import {
  LoadSummaryNotification,
  SummaryNotificationLoaded,
  SummaryNotificationError,
  ApplyPricingUpdateforEstimateLineItems,
  ApplyPricingUpdateforEstimateLineItemsSuccess,
  ApplyPricingUpdateforEstimateLineItemsError,
} from './summary.actions';

// !! Dev Note: Dependencies on other data-access libs should be avoided where possible as this usually points to an unwanted coupling.
// In this instance the summary API currently has hard depedencies on the estimate and drawing models and cannot be avoided.
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateLineItemSummaryService } from '../services/estimate-line-item-summary.service';
import { SummaryNotification } from '../models/summary-notification-model';
import { SummaryFacade } from './summary.facade';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';

describe('SummaryEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const estimateLineItemSummaryService: EstimateLineItemSummaryService = <any>{
      getNotifications() {
        return of();
      },
      getEstimateLineItemsForPriceUpdate() {
        return of([]);
      },
      applyEstimateLineItemsForPriceUpdate() {
        return of();
      },
    };

    const estimatesFacade = {
      selectedEstimate$: EMPTY,
      selectedEstimateId$: EMPTY,
    };

    const summaryFacade = MockService(SummaryFacade, {
      priceUpdateEstimateLineItems$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SummaryEffects,
        provideMockActions(() => actions$),
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: SummaryFacade, useFactory: () => summaryFacade },
        { provide: EstimateLineItemSummaryService, useFactory: () => estimateLineItemSummaryService },
      ],
    });
  });

  describe('loadSummaryNotifications$', () => {
    it('should dispatch a SummaryNotificationLoaded action when summary notifications was successfully retrieved', () => {
      const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const summaryNotification: SummaryNotification = {
        missingLaborCount: 0,
        missingNetPriceCount: 0,
      };
      const estLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      spyOn(estLineItemSummaryService, 'getNotifications').and.returnValue(of(summaryNotification));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.loadSummaryNotifications$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new LoadSummaryNotification());

      // Assert
      expect(emits).toEqual([new SummaryNotificationLoaded(<any>summaryNotification)]);
    });

    it('should catch error while get summary missing price/labor notifications', () => {
      const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const estLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estLineItemSummaryService, 'getNotifications').withArgs('estimate-id').and.returnValue(throwError('error'));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.loadSummaryNotifications$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new LoadSummaryNotification());

      // Assert
      expect(emits).toEqual([new SummaryNotificationError('error')]);
    });
  });

  describe('applyPricingUpdateforEstimateLineItems$', () => {
    it('should dispatch a ApplyPricingUpdateforEstimateLineItemsSuccess action when the price update was successfull', () => {
      const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
      estimateFacade.selectedEstimateId$ = of('estimate-id');

      const summaryFacade = TestBed.inject(SummaryFacade);
      const update: EstimateLineItemPriceUpdate[] = [
        {
          itemId: '1',
          catalog: 'luckins',
          labor: 10,
          unitPrice: 20,
          priceLaborUnitDisplayValue: '1',
          sizeString: '1',
        },
      ];
      summaryFacade.priceUpdateEstimateLineItems$ = of(<any>update);

      const estLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estLineItemSummaryService, 'applyEstimateLineItemsForPriceUpdate').and.returnValue(of(true));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.applyPricingUpdateforEstimateLineItems$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new ApplyPricingUpdateforEstimateLineItems());

      // Assert
      expect(emits).toEqual(
        jasmine.arrayContaining([new ApplyPricingUpdateforEstimateLineItemsSuccess('estimate-id')])
      );
    });

    it('should dispatch a LoadSummaryNotifications action when the price update was successfull', () => {
      const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
      estimateFacade.selectedEstimateId$ = of('estimate-id');

      const summaryFacade = TestBed.inject(SummaryFacade);
      const update: EstimateLineItemPriceUpdate[] = [];
      summaryFacade.priceUpdateEstimateLineItems$ = of(<any>update);

      const estLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estLineItemSummaryService, 'applyEstimateLineItemsForPriceUpdate').and.returnValue(of(true));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.applyPricingUpdateforEstimateLineItems$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new ApplyPricingUpdateforEstimateLineItems());

      // Assert
      expect(emits).toEqual(jasmine.arrayContaining([new LoadSummaryNotification()]));
    });

    it('should catch error while pricing update for estimate line items', () => {
      const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
      estimateFacade.selectedEstimateId$ = of('estimate-id');

      const summaryFacade = TestBed.inject(SummaryFacade);
      const update: EstimateLineItemPriceUpdate[] = [
        {
          itemId: '1',
          catalog: 'luckins',
          labor: 10,
          unitPrice: 20,
          priceLaborUnitDisplayValue: '1',
          sizeString: '1',
        },
      ];
      summaryFacade.priceUpdateEstimateLineItems$ = of(<any>update);

      const estLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estLineItemSummaryService, 'applyEstimateLineItemsForPriceUpdate').and.returnValue(throwError('error'));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.applyPricingUpdateforEstimateLineItems$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new ApplyPricingUpdateforEstimateLineItems());

      // Assert
      expect(emits).toEqual([new ApplyPricingUpdateforEstimateLineItemsError('error')]);
    });
  });
});
