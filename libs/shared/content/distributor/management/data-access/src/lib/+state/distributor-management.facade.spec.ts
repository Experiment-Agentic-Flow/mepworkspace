import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { DistributorManagementFacade } from './distributor-management.facade';
import * as DistributorManagementActions from './distributor-management.actions';
import { initialState, DistributorManagementPartialState } from './distributor-management.reducer';
import { myDistributorsQuery } from './distributor-management.selectors';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorManagementFacade', () => {
  let store: MockStore<DistributorManagementPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [DistributorManagementFacade, provideMockStore({ initialState })],
    });
    store = TestBed.inject(Store) as MockStore<DistributorManagementPartialState>;
  });

  describe('myDistributors$', () => {
    it('should return list of my distributors', () => {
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
        if (selector === myDistributorsQuery.getMyDistributors) {
          return of(dummyDistributors);
        }
        return EMPTY;
      });

      const facade = new DistributorManagementFacade(store);
      let myDistributors = [];
      facade.myDistributors$.subscribe((distributors) => (myDistributors = distributors));

      expect(myDistributors).toEqual(dummyDistributors);
    });
  });

  describe('loadMyDistributors', () => {
    it('should dispatch an action to load my distributors', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DistributorManagementFacade);
      subject.loadMyDistributors();

      expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorManagementActions.loadMyDistributors());
    });
  });

  describe('loadDistributors', () => {
    [{}, {pageNumber: 2, pageSize: 20}].forEach((pagination) => {
      it('should dispatch an action to load distributors', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(DistributorManagementFacade);

        if(pagination.pageNumber && pagination.pageSize) {
          subject.loadDistributors(pagination.pageNumber, pagination.pageSize);

          expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorManagementActions
            .loadDistributors({pageNumber: pagination.pageNumber, pageSize: pagination.pageSize}));
        } else {
          subject.loadDistributors();

          expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorManagementActions
            .loadDistributors({pageNumber: 1, pageSize: 100}));
        }
      });
    });
  })

  describe('distributorDeleted', () => {
    it('should dispatch an action to distributor deleted', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DistributorManagementFacade);
      subject.distributorDeleted('1');

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        DistributorManagementActions.distributorDeleted({ relationshipId: '1' })
      );
    });
  });
});
