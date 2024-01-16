import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EMPTY, ReplaySubject, of } from 'rxjs';
import { DistributorManagementFacade } from './distributor-management.facade';
import * as DistributorManagementActions from './distributor-management.actions';
import { initialState, DistributorManagementPartialState } from './distributor-management.reducer';
import { distributorManagementQuery } from './distributor-management.selectors';
import { CreateRelationshipRequest, DistributorResponse, ErpVendorResponse, Paginated, RelationshipResponse, RelationshipStatus, UpdateRelationshipRequest } from '@hcworkspace/shared/content/distributor/management/model';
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

  const mockDistributor = {
    id: '1',
    name: 'Distributor test',
    branchName: 'Branch name',
    phone: '123456789',
    address: {
      address1: 'address1',
      address2: 'address2',
      city: 'city',
      stateProvince: 'state',
      postalCode: 'postalCode',
      country: 'country'
    }
  } as DistributorResponse;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [],
      providers: [DistributorManagementFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });
    store = TestBed.inject(Store) as MockStore<DistributorManagementPartialState>;
  });

  describe('relationships$', () => {
    it('should return list of relationships', () => {
      const dummyRelationships: Paginated<RelationshipResponse> = <any>{
        items: [
          {
            id: '1',
            distributor: {
              id: 'distributor-id-1',
              name: 'Distributor one',
              url: 'url-test'
            },
          },
          {
            id: '2',
            distributor: {
              id: 'distributor-id-2',
              name: 'Distributor two',
              url: 'url-test'
            }
          },
        ],
      }

      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === distributorManagementQuery.getRelationships) {
          return of(dummyRelationships);
        }
        return EMPTY;
      });

      const facade = new DistributorManagementFacade(store, actions$);
      let result = [];
      facade.relationships$.subscribe((relationships) => (result = relationships.items));

      expect(result).toEqual(dummyRelationships.items);
    });
  });

  describe('loadRelationships', () => {
    [{}, {pageNumber: 2, pageSize: 20, status: RelationshipStatus.Approved}].forEach((request) => {
      it('should dispatch an action to load relationships', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(DistributorManagementFacade);

        if(request.pageNumber && request.pageSize && request.status) {
          subject.loadRelationships(request.pageNumber, request.pageSize, request.status);

          expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorManagementActions
            .loadRelationships({pageNumber: request.pageNumber, pageSize: request.pageSize, status: request.status}));
        } else {
          subject.loadRelationships();

          expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorManagementActions
            .loadRelationships({pageNumber: 1, pageSize: 100, status: ''}));
        }
      });
    });
  });

  describe('loadDistributor', () => {
    it('should dispatch an action to load distributor', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(DistributorManagementFacade);
      subject.loadDistributor('1');

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        DistributorManagementActions.loadDistributor({ distributorId: '1' })
      );
    });
  });

  describe('distributor$', () => {
    it('should return distributorResponse', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === distributorManagementQuery.getDistributor) {
          return of(mockDistributor);
        }
        return EMPTY;
      });
      const facade = TestBed.inject(DistributorManagementFacade);
      let expectedDistributor: DistributorResponse = undefined;

      facade.distributor$.subscribe((distributor) => (expectedDistributor = distributor));

      expect(expectedDistributor).toEqual(mockDistributor);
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
