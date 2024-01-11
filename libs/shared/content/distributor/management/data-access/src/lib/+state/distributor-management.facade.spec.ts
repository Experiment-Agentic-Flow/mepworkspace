import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EMPTY, ReplaySubject, of } from 'rxjs';
import { DistributorManagementFacade } from './distributor-management.facade';
import * as DistributorManagementActions from './distributor-management.actions';
import { initialState, DistributorManagementPartialState } from './distributor-management.reducer';
import { distributorManagementQuery } from './distributor-management.selectors';
import { CreateRelationshipRequest, ErpVendorResponse, MyDistributor, Paginated, UpdateRelationshipRequest } from '@hcworkspace/shared/content/distributor/management/model';
import { provideMockActions } from '@ngrx/effects/testing';

describe('DistributorManagementFacade', () => {
  let store: MockStore<DistributorManagementPartialState>;
  let actions$: ReplaySubject<any>;

  const mockErpVendorsResponse = {
    itemCount: 2,
    items: [
      {
        name: 'erpVendorName-1',
        erpVendorCode: 'erpVendorCode-1'
      },
      {
        name: 'erpVendorName-2',
        erpVendorCode: 'erpVendorCode-2'
      }
  ] as ErpVendorResponse[],
    pageNumber: 1,
    pageSize: 2,
    totalItems: 2,
    totalPages: 1
  } as Paginated<ErpVendorResponse>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [],
      providers: [DistributorManagementFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });
    store = TestBed.inject(Store) as MockStore<DistributorManagementPartialState>;
  });

  describe('myDistributors$', () => {
    it('should return list of my distributors', () => {
      const dummyDistributors: Paginated<MyDistributor> = <any>{
        items: [
          {
            distributorId: '1',
            distributorName: 'Distributor one',
          },
          {
            distributorId: '2',
            distributorName: 'Distributor two',
          },
        ],
      }

      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === distributorManagementQuery.getMyDistributors) {
          return of(dummyDistributors);
        }
        return EMPTY;
      });

      const facade = new DistributorManagementFacade(store, actions$);
      let myDistributors = [];
      facade.myDistributors$.subscribe((distributors) => (myDistributors = distributors.items));

      expect(myDistributors).toEqual(dummyDistributors.items);
    });
  });

  describe('loadMyDistributors', () => {
    [{}, {pageNumber: 2, pageSize: 20}].forEach((pagination) => {
      it('should dispatch an action to load my distributors', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(DistributorManagementFacade);

        if(pagination.pageNumber && pagination.pageSize) {
          subject.loadMyDistributors(pagination.pageNumber, pagination.pageSize);

          expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorManagementActions
            .loadMyDistributors({pageNumber: pagination.pageNumber, pageSize: pagination.pageSize}));
        } else {
          subject.loadMyDistributors();

          expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorManagementActions
            .loadMyDistributors({pageNumber: 1, pageSize: 100}));
        }
      });
    });
  });

  describe('loadErpVendors', () => {
    it('should dispatch an action to load erpVendors with provided pageNumber and pageSize', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(DistributorManagementFacade);
      subject.loadErpVendors(1, 2);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        DistributorManagementActions.loadErpVendors({ pageNumber: 1, pageSize: 2 })
      );
    });

    it('should dispatch an action to load erpVendors with default pageNumber and pageSize', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(DistributorManagementFacade);
      subject.loadErpVendors();

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        DistributorManagementActions.loadErpVendors({ pageNumber: 1, pageSize: 100 })
      );
    });
  });

  describe('erpVendors$', () => {
    it('should return erpVendorsResponse', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === distributorManagementQuery.getErpVendors) {
          return of(mockErpVendorsResponse);
        }
        return EMPTY;
      });
      const facade = TestBed.inject(DistributorManagementFacade);
      let expectedErpVendors: Paginated<ErpVendorResponse> = undefined;

      facade.erpVendors$.subscribe((erpVendors) => (expectedErpVendors = erpVendors));

      expect(expectedErpVendors).toEqual(mockErpVendorsResponse);
    });
  });

  describe('updateRelationship', () => {
    it('should dispatch an action to updateRelationship', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(DistributorManagementFacade);
      const operations =  [{op: 'add', path: '/erpVendorCode', value: '123' }] as UpdateRelationshipRequest[];
      subject.updateRelationship('relationshipId', operations);

      expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorManagementActions.updateRelationship(
      {
        relationshipId: 'relationshipId',
        operations: [{op: 'add', path: '/erpVendorCode', value: '123' }] as UpdateRelationshipRequest[]
      }));
    });
  });

  describe('createRelationship', () => {
    it('should dispatch an action to createRelationship', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(DistributorManagementFacade);
      const createRelationshipRequest = {
        accountNumber: 'accountNumber',
        distributorId: 'distributorId',
        message: 'message'
      } as CreateRelationshipRequest;

      subject.createRelationship(createRelationshipRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorManagementActions.createRelationship({createRelationshipRequest}));
    });
  });

  describe('deleteRelationship', () => {
    it('should dispatch an action to delete relationship', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(DistributorManagementFacade);
      subject.deleteRelationship('1');

      expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorManagementActions.deleteRelationship({ relationshipId: '1' }));
    });
  });

  describe('selectedRelationshipId', () => {
    it('should dispatch an action to selectedRelationship', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(DistributorManagementFacade);
      subject.selectedRelationshipId('relationshipId');

      expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorManagementActions.selectedRelationshipId({ selectedRelationshipId: 'relationshipId' }));
    });
  });

  describe('selectedRelationshipId$', () => {
    it('should return selectedRelationshipId', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === distributorManagementQuery.getSelectedRelationshipId) {
          return of('id-1');
        }
        return EMPTY;
      });
      const facade = TestBed.inject(DistributorManagementFacade);
      let expectedRelationshipId: string = undefined;

      facade.selectedRelationshipId$.subscribe((relationshipId) => (expectedRelationshipId = relationshipId));

      expect(expectedRelationshipId).toEqual('id-1');
    });
  });

  describe('isUpdatedRelationshipSuccess$', () => {
    it('should capture update relationship success action', () => {
      const subject = TestBed.inject(DistributorManagementFacade);
      const emits = [];
      subject.isUpdatedRelationshipSuccess$.subscribe((success) => emits.push(success));

      actions$.next(DistributorManagementActions.updateRelationshipSuccess());

      expect(emits[0]).toEqual(DistributorManagementActions.updateRelationshipSuccess());
    });
  });

  describe('isUpdatedRelationshipFailure$', () => {
    it('should capture update relationship failure action', () => {
      const subject = TestBed.inject(DistributorManagementFacade);
      const emits = [];
      subject.isUpdatedRelationshipFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(DistributorManagementActions.updateRelationshipFailure({ errorMessage: 'error' }));

      expect(emits[0]).toEqual(DistributorManagementActions.updateRelationshipFailure({ errorMessage: 'error' }));
    });
  });

  describe('isCreatedRelationshipSuccess$', () => {
    it('should capture create relationship success action', () => {
      const subject = TestBed.inject(DistributorManagementFacade);
      const emits = [];
      subject.isCreatedRelationshipSuccess$.subscribe((success) => emits.push(success));

      actions$.next(DistributorManagementActions.createRelationshipSuccess({ relationshipId: 'relationshipId' }));

      expect(emits[0]).toEqual(DistributorManagementActions.createRelationshipSuccess({ relationshipId: 'relationshipId' }));
    });
  });

  describe('isCreatedRelationshipFailure$', () => {
    it('should capture created relationship failure action', () => {
      const subject = TestBed.inject(DistributorManagementFacade);
      const emits = [];
      subject.isCreatedRelationshipFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(DistributorManagementActions.createRelationshipFailure({ errorMessage: 'error' }));

      expect(emits[0]).toEqual(DistributorManagementActions.createRelationshipFailure({ errorMessage: 'error' }));
    });
  });

  describe('isDeletedRelationshipSuccess$', () => {
    it('should capture delete relationship success action', () => {
      const subject = TestBed.inject(DistributorManagementFacade);
      const emits = [];
      subject.isDeletedRelationshipSuccess$.subscribe((success) => emits.push(success));

      actions$.next(DistributorManagementActions.deleteRelationshipSuccess({ relationshipId: '1' }));

      expect(emits[0]).toEqual(DistributorManagementActions.deleteRelationshipSuccess({ relationshipId: '1' }));
    });
  });

  describe('isDeletedRelationshipFailure$', () => {
    it('should capture delete relationship failure action', () => {
      const subject = TestBed.inject(DistributorManagementFacade);
      const emits = [];
      subject.isDeletedRelationshipFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(DistributorManagementActions.deleteRelationshipFailure({ errorMessage: 'error' }));

      expect(emits[0]).toEqual(DistributorManagementActions.deleteRelationshipFailure({ errorMessage: 'error' }));
    });
  });
});
