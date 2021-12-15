import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { BehaviorSubject, EMPTY, of, ReplaySubject, Subject, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';

import * as DistributorPricingActions from './distributor-pricing.actions';
import { DistributorPricingEffects } from './distributor-pricing.effects';
import { DistributorPricingService } from '../services/distributor-pricing.service';
import {
  PricingItem,
  PublishItemsForDistributorPricingResponse,
} from '@hcworkspace/shared/content/distributor/pricing/model';
import { DistributorPricingFacade } from './distributor-pricing.facade';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorPricingEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    const distributorPricingServiceStub = MockService(DistributorPricingService, {
      publishItemsForDistributorPricing: () => EMPTY,
      publishDistributors: () => EMPTY,
    });

    const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
      correlationId$: EMPTY,
    });

    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        DistributorPricingEffects,
        { provide: DistributorPricingService, useFactory: () => distributorPricingServiceStub },
        { provide: DistributorPricingFacade, useFactory: () => distributorPricingFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('publishPricingItems$', () => {
    it('should publish items for distributor pricing and return an action on success', () => {
      const pricingItems = <PricingItem[]>[
        {
          itemId: '1',
          itemDescription: 'Distributor one',
        },
        {
          itemId: '2',
          itemDescription: 'Distributor two',
        },
      ];

      actions$.next(
        DistributorPricingActions.publishPricingItems({
          payload: { applicationId: 'hcui', aggregateId: 'aggregate-id-1', pricingItems },
        })
      );

      const distributorPricingService = TestBed.inject(DistributorPricingService);

      spyOn(distributorPricingService, 'publishItemsForDistributorPricing').and.returnValue(
        of(<PublishItemsForDistributorPricingResponse>{ correlationId: '1' })
      );

      const effects = TestBed.inject(DistributorPricingEffects);

      const emits = [];
      effects.publishPricingItems$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(DistributorPricingActions.publishPricingItemsSuccess({ payload: '1' }));
      expect(distributorPricingService.publishItemsForDistributorPricing).toHaveBeenCalledWith(
        'hcui',
        'aggregate-id-1',
        pricingItems
      );
    });

    it('should call loadMyDistributors and dispatch loadMyDistributorsFailure when the service errors', () => {
      const pricingItems = <PricingItem[]>[
        {
          itemId: '1',
          itemDescription: 'Distributor one',
        },
        {
          itemId: '2',
          itemDescription: 'Distributor two',
        },
      ];
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      spyOn(distributorPricingService, 'publishItemsForDistributorPricing').and.returnValue(
        throwError('Publish pricing items error')
      );
      const effects = TestBed.inject(DistributorPricingEffects);

      const emits = [];
      actions$.next(
        DistributorPricingActions.publishPricingItems({
          payload: { applicationId: 'hcui', aggregateId: 'aggregate-id-1', pricingItems },
        })
      );
      effects.publishPricingItems$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(DistributorPricingActions.publishPricingItemsFailure());
    });
  });

  describe('publishDistributors$', () => {
    it('should emit a success action on publish distributors success', () => {
      const dummyDistributors: Distributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
      ];
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.correlationId$ = new BehaviorSubject('1').asObservable();
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      spyOn(distributorPricingService, 'publishDistributors')
        .withArgs('1', dummyDistributors)
        .and.returnValue(of(true));
      const effects = TestBed.inject(DistributorPricingEffects);
      const emits = [];
      effects.publishDistributors$.subscribe((result) => emits.push(result));

      actions$.next(
        DistributorPricingActions.publishDistributors({
          payload: dummyDistributors,
        })
      );

      expect(emits[0]).toEqual(DistributorPricingActions.publishDistributorsSuccess());
    });

    it('should emit a failue action error occured on publish distributors', () => {
      const dummyDistributors: Distributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
      ];
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.correlationId$ = new BehaviorSubject('1').asObservable();
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      spyOn(distributorPricingService, 'publishDistributors')
        .withArgs('1', dummyDistributors)
        .and.returnValue(throwError('Error'));
      const emits = [];
      const effects = TestBed.inject(DistributorPricingEffects);
      effects.publishDistributors$.subscribe((result) => emits.push(result));

      actions$.next(
        DistributorPricingActions.publishDistributors({
          payload: dummyDistributors,
        })
      );

      expect(emits[0]).toEqual(DistributorPricingActions.publishDistributorsFailure());
    });
  });

  describe('notifyDistributorPricingStatus$', () => {
    it('should emit a success action on notify distributor pricing status success', () => {
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      spyOn(distributorPricingService, 'notifyDistributorPricingStatus')
        .withArgs('correlation-id-1')
        .and.returnValue(of(<any>{}));
      const effects = TestBed.inject(DistributorPricingEffects);
      const emits = [];
      effects.notifyDistributorPricingStatus$.subscribe((result) => emits.push(result));

      actions$.next(DistributorPricingActions.notifyDistributorPricingStatus({ payload: 'correlation-id-1' }));

      expect(emits[0]).toEqual(DistributorPricingActions.notifyDistributorPricingStatusSuccess());
    });

    it('should emit a failure action on notify distributor pricing status failure', () => {
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      spyOn(distributorPricingService, 'notifyDistributorPricingStatus')
        .withArgs('correlation-id-1')
        .and.returnValue(throwError('error'));
      const effects = TestBed.inject(DistributorPricingEffects);
      const emits = [];
      effects.notifyDistributorPricingStatus$.subscribe((result) => emits.push(result));

      actions$.next(DistributorPricingActions.notifyDistributorPricingStatus({ payload: 'correlation-id-1' }));

      expect(emits[0]).toEqual(DistributorPricingActions.notifyDistributorPricingStatusFailure());
    });
  });
});
