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
    jest.clearAllMocks();
    const distributorPricingServiceStub = MockService(DistributorPricingService, {
      publishItemsForDistributorPricing: () => EMPTY,
      publishDistributors: () => EMPTY,
    });

    const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
      pricingRequestId$: EMPTY,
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
          identifier: '1',
          itemDescription: 'Distributor one',
        },
        {
          identifier: '2',
          itemDescription: 'Distributor two',
        },
      ];

      actions$.next(
        DistributorPricingActions.publishPricingItems({
          payload: { applicationId: 'hcui', aggregateId: 'aggregate-id-1', pricingItems },
        })
      );

      const distributorPricingService = TestBed.inject(DistributorPricingService);

      jest
        .spyOn(distributorPricingService, 'publishItemsForDistributorPricing')
        .mockReturnValue(of(<PublishItemsForDistributorPricingResponse>{ pricingRequestId: '1' }));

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
          identifier: '1',
          itemDescription: 'Distributor one',
        },
        {
          identifier: '2',
          itemDescription: 'Distributor two',
        },
      ];
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      jest
        .spyOn(distributorPricingService, 'publishItemsForDistributorPricing')
        .mockReturnValue(throwError('Publish pricing items error'));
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
      distributorPricingFacade.pricingRequestId$ = new BehaviorSubject('1').asObservable();
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      jest
        .spyOn(distributorPricingService, 'publishDistributors')
        .mockImplementation((pricingRequestId, distributors, flag) => {
          if (
            pricingRequestId === '1' &&
            JSON.stringify(distributors) === JSON.stringify(dummyDistributors) &&
            flag === false
          ) {
            return of(true);
          } else {
            return of(false);
          }
        });

      const effects = TestBed.inject(DistributorPricingEffects);
      const emits = [];
      effects.publishDistributors$.subscribe((result) => emits.push(result));

      actions$.next(
        DistributorPricingActions.publishDistributors({
          distributors: dummyDistributors,
          includeAlternates: false,
        })
      );

      expect(emits[0]).toEqual(DistributorPricingActions.publishDistributorsSuccess());
    });

    it('should emit a success action on publish distributors with accepting alternates got success', () => {
      const dummyDistributors: Distributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
      ];
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.pricingRequestId$ = new BehaviorSubject('1').asObservable();
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      jest
        .spyOn(distributorPricingService, 'publishDistributors')
        .mockImplementation((pricingRequestId, distributors, includeAlternates) => {
          if (
            pricingRequestId === '1' &&
            JSON.stringify(distributors) === JSON.stringify(dummyDistributors) &&
            includeAlternates === true
          ) {
            return of(true);
          } else {
            return of(false);
          }
        });

      const effects = TestBed.inject(DistributorPricingEffects);
      const emits = [];
      effects.publishDistributors$.subscribe((result) => emits.push(result));

      actions$.next(
        DistributorPricingActions.publishDistributors({
          distributors: dummyDistributors,
          includeAlternates: true,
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
      distributorPricingFacade.pricingRequestId$ = new BehaviorSubject('1').asObservable();
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      jest
        .spyOn(distributorPricingService, 'publishDistributors')
        .mockImplementation((pricingRequestId, distributors, includeAlternates) => {
          if (
            pricingRequestId === '1' &&
            JSON.stringify(distributors) === JSON.stringify(dummyDistributors) &&
            includeAlternates === false
          ) {
            return throwError(() => new Error('Error'));
          }
          return of(false);
        });

      const emits = [];
      const effects = TestBed.inject(DistributorPricingEffects);
      effects.publishDistributors$.subscribe((result) => emits.push(result));

      actions$.next(
        DistributorPricingActions.publishDistributors({
          distributors: dummyDistributors,
          includeAlternates: false,
        })
      );

      expect(emits[0]).toEqual(DistributorPricingActions.publishDistributorsFailure());
    });
  });

  describe('applyPricingSelections$', () => {
    it('should emit a success action on apply pricing selections success', () => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.pricingRequestId$ = new BehaviorSubject('1').asObservable();
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      jest.spyOn(distributorPricingService, 'applyPricingSelections').mockImplementation((pricingRequestId) => {
        if (pricingRequestId === '1') {
          return of(true);
        }
        return of(false);
      });

      const effects = TestBed.inject(DistributorPricingEffects);
      const emits = [];
      effects.applyPricingSelections$.subscribe((result) => emits.push(result));

      actions$.next(DistributorPricingActions.applyPricingSelections());

      expect(emits[0]).toEqual(DistributorPricingActions.applyPricingSelectionsSuccess());
    });
  });

  describe('selectLowestPrice$', () => {
    it('should emit a success action on select lowest price success', () => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.pricingRequestId$ = new BehaviorSubject('1').asObservable();
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      jest.spyOn(distributorPricingService, 'selectLowestPrice').mockImplementation((pricingRequestId) => {
        if (pricingRequestId === '1') {
          return of(100);
        }
        return of(null);
      });
      const effects = TestBed.inject(DistributorPricingEffects);
      const emits = [];
      effects.selectLowestPrice$.subscribe((result) => emits.push(result));

      actions$.next(DistributorPricingActions.selectLowestPrice());

      expect(emits[0]).toEqual(DistributorPricingActions.selectLowestPriceSuccess({ payload: 100 }));
    });
  });
});
