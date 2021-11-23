import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { DistributorPricingFacade } from './distributor-pricing.facade';
import * as DistributorPricingActions from './distributor-pricing.actions';
import { initialState, DistributorPricingPartialState } from './distributor-pricing.reducer';
import { distributorPricingQuery } from './distributor-pricing.selectors';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorPricingFacade', () => {
  let store: MockStore<DistributorPricingPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [DistributorPricingFacade, provideMockStore({ initialState })],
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

      const facade = new DistributorPricingFacade(store);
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
});
