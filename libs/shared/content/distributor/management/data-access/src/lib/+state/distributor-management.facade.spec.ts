import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { DistributorManagementFacade } from './distributor-management.facade';
import * as DistributorManagementActions from './distributor-management.actions';
import { initialState, DistributorManagementPartialState } from './distributor-management.reducer';
import { distributorManagementQuery } from './distributor-management.selectors';
import { ErpVendorResponse, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorManagementFacade', () => {
  let store: MockStore<DistributorManagementPartialState>;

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
    TestBed.configureTestingModule({
      imports: [],
      providers: [DistributorManagementFacade, provideMockStore({ initialState })],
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

      const facade = new DistributorManagementFacade(store);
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
});
