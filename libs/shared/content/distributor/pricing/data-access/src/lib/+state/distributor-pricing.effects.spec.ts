import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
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
  let effects: DistributorPricingEffects;

  beforeEach(() => {
    const distributorPricingServiceStub = MockService(DistributorPricingService, {
      publishItemsForDistributorPricing: () => EMPTY,
    });

    const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
      correlationId$: EMPTY,
    });

    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        DistributorPricingEffects,
        { provide: DistributorPricingService, useFactory: () => distributorPricingServiceStub },
        { provide: DistributorPricingFacade, useValue: distributorPricingFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(DistributorPricingEffects);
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

  describe('submitPriceSearchRequest$', () => {
    it('should publish items for distributor pricing and return an action on success', () => {
      const dummyDistributors: Distributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
      ];      

      actions$.next(
        DistributorPricingActions.submitPriceSearchRequest({
          payload: { correlationId: 'test', distributors: dummyDistributors },
        })
      );

      const distributorPricingService = TestBed.inject(DistributorPricingService);

      spyOn(distributorPricingService, 'submitPriceSearchRequest').and.returnValue(of(true));

      const effects = TestBed.inject(DistributorPricingEffects);

      const emits = [];
      effects.submitPriceSearchRequest$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(DistributorPricingActions.submitPriceSearchRequest({ payload: { correlationId: 'test', distributors: dummyDistributors } }));
      expect(distributorPricingService.submitPriceSearchRequest).toHaveBeenCalledWith(      
         'test',
          dummyDistributors
      );
    });
  });
});
