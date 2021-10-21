import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { DistributorManagementFacade } from './distributor-management.facade';
import * as DistributorManagementActions from './distributor-management.actions';
import { initialState, DistributorManagementPartialState } from './distributor-management.reducer';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { myDistributorsQuery } from './distributor-management.selectors';
import { Distributor } from '@hcworkspace/shared/distributor-management/model';

describe('DistributorManagementFacade', () => {
  let store: MockStore<DistributorManagementPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        DistributorManagementFacade,
        provideMockStore({
          initialState,
        }),
      ],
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

  describe('searchedDistributors$', () => {
    it('should return list of searched distributors', () => {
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
        if (selector === myDistributorsQuery.getSearchedDistributors) {
          return of(dummyDistributors);
        }
        return EMPTY;
      });

      const facade = new DistributorManagementFacade(store);
      let searchedDistributors = [];
      facade.searchedDistributors$.subscribe((distributors) => (searchedDistributors = distributors));

      expect(searchedDistributors).toEqual(dummyDistributors);
    });
  });

  describe('isDeleteDistributorSuccess$', () => {
    it('should return status of delete distributor success', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === myDistributorsQuery.getIsDeleteDistributorSuccess) {
          return of(true);
        }
        return EMPTY;
      });

      const facade = new DistributorManagementFacade(store);
      let emit;
      facade.isDeleteDistributorSuccess$.subscribe((result) => (emit = result));

      expect(emit).toBeTruthy();
    });
  });

  describe('isDeleteDistributorFailed$', () => {
    it('should return status of delete distributor failure', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === myDistributorsQuery.getIsDeleteDistributorFailed) {
          return of(true);
        }
        return EMPTY;
      });

      const facade = new DistributorManagementFacade(store);
      let emit;
      facade.isDeleteDistributorFailed$.subscribe((result) => (emit = result));

      expect(emit).toBeTruthy();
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

  describe('deleteDistributor', () => {
    it('should dispatch an action to delete distributor', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DistributorManagementFacade);
      subject.deleteDistributor('1');

      expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorManagementActions.deleteDistributor({ payload: '1' }));
    });
  });

  describe('searchDistributors', () => {
    it('should dispatch an action to search for distributors', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DistributorManagementFacade);
      subject.searchDistributors('12345', '5', 'Electrical');

      const payload = { zipCode: '12345', distance: '5', industry: 'Electrical' };
      expect(storeMock.dispatch).toHaveBeenCalledWith(
        DistributorManagementActions.searchDistributors({ payload: payload })
      );
    });
  });

  describe('submitConnectionRequest', () => {
    it('should dispatch an action to submit a new connection request', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DistributorManagementFacade);
      const dummyDistributor: Distributor = <any>{
        distributorId: '1',
        distributorName: 'Distributor one',
      };
      subject.submitConnectionRequest(dummyDistributor, '123', 'Test');

      const payload = { zipCode: '12345', distance: '5', industry: 'Electrical' };
      expect(storeMock.dispatch).toHaveBeenCalledWith(
        DistributorManagementActions.submitConnectionRequest({
          payload: { distributor: dummyDistributor, accountNumber: '123', distributorMessage: 'Test' },
        })
      );
    });
  });

  describe('resetSubmitConnectionRequestFlags', () => {
    it('should dispatch an action to reset the submit connection success/failure flags', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DistributorManagementFacade);
      subject.resetSubmitConnectionRequestFlags();

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        DistributorManagementActions.resetSubmitConnectionRequestFlags()
      );
    });
  });
});
