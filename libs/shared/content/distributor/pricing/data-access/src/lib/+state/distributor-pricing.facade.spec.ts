import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EMPTY, of, ReplaySubject } from 'rxjs';
import { DistributorPricingFacade } from './distributor-pricing.facade';
import * as DistributorPricingActions from './distributor-pricing.actions';
import { initialState, DistributorPricingPartialState } from './distributor-pricing.reducer';
import { distributorPricingQuery } from './distributor-pricing.selectors';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';

describe('DistributorPricingFacade', () => {
  let store: MockStore<DistributorPricingPartialState>;
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [DistributorPricingFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });
    store = TestBed.inject(Store) as MockStore<DistributorPricingPartialState>;
  });

  describe('selectedDistributors$', () => {
    it('should return list of picked distributors for pricing', () => {
      const dummyDistributors: Distributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
        {
          distributorId: '2',
          distributorName: 'Distributor two',
        },
      ];

      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === distributorPricingQuery.getSelectedDistributors) {
          return of(dummyDistributors);
        }
        return EMPTY;
      });

      const facade = new DistributorPricingFacade(store, actions$);
      let selectedDistributors = [];
      facade.selectedDistributors$.subscribe((distributors) => (selectedDistributors = distributors));

      expect(selectedDistributors).toEqual(dummyDistributors);
    });
  });

  describe('selectDistributors', () => {
    it('should dispatch an action to select picked distributors for pricing', () => {
      const dummyDistributors: Distributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
        {
          distributorId: '2',
          distributorName: 'Distributor two',
        },
      ];
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(DistributorPricingFacade);
      subject.selectDistributors(dummyDistributors);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        DistributorPricingActions.selectDistributors({ payload: dummyDistributors })
      );
    });
  });

  describe('publishPricingItems', () => {
    it('should dispatch an action to publish item for distributor pricing', () => {
      const pricingItems = <PricingItem[]>[
        {
          itemId: '1',
          itemDescription: 'Description 1',
        },
        {
          itemId: '2',
          itemDescription: 'Description 2',
        },
      ];
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(DistributorPricingFacade);
      subject.publishPricingItems('hcui', 'aggregate-id-1', pricingItems);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        DistributorPricingActions.publishPricingItems({
          payload: { applicationId: 'hcui', aggregateId: 'aggregate-id-1', pricingItems },
        })
      );
    });
  });
});
