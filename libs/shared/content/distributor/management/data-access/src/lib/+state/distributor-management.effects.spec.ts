import { TestBed } from '@angular/core/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';

import { DistributorManagementEffects } from './distributor-management.effects';
import * as DistributorManagementActions from './distributor-management.actions';
import { DistributorManagementService } from '../services/distributor-management.service';
import { ContractorIntegrationService } from '../services/contractor-integration.service';
import { CreateRelationshipRequest, ErpVendorResponse, Paginated, UpdateRelationshipRequest } from '@hcworkspace/shared/content/distributor/management/model';
import { RelationshipManagerService } from '../services/relationship-manager.service';
import { HttpEventType, HttpResponse } from '@angular/common/http';

describe('DistributorManagementEffects', () => {
  let actions$: ReplaySubject<any>;

  const mockDistributors = {
    items : [
      {
        distributorId: '1',
        distributorName: 'Distributor one',
        status: 'ContractorRequested',
      },
      {
        distributorId: '2',
        distributorName: 'Distributor two',
        status: 'SubmittedToDistributor',
      },
      {
        distributorId: '3',
        distributorName: 'Distributor three',
        status: 'Approved',
      },
    ],
    itemCount: 3,
    totalPages: 1,
    totalItems: 3,
    pageNumber: 1,
    pageSize: 1
  } as any;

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
    const distributorManagementServiceStub = MockService(DistributorManagementService, {
      getMyDistributors: () => EMPTY,
    });

    const contractorIntegrationService = MockService(ContractorIntegrationService, {
      getErpVendors: () => EMPTY,
    });

    const relationshipManagerService = MockService(RelationshipManagerService, {
      updateRelationship: () => EMPTY,
      createRelationship: () => EMPTY
    });

    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        DistributorManagementEffects,
        { provide: DistributorManagementService, useFactory: () => distributorManagementServiceStub },
        { provide: ContractorIntegrationService, useFactory: () => contractorIntegrationService },
        { provide: RelationshipManagerService, useFactory:() => relationshipManagerService },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('loadMyDistributors', () => {
    it('should call loadDistributors and dispatch loadMyDistributorsSuccess action when service result is valid', () => {
      actions$.next(DistributorManagementActions.loadMyDistributors({pageNumber: 1, pageSize: 1}));

      const distributorManagementService = TestBed.inject(DistributorManagementService);

      const serviceSpy = spyOn(distributorManagementService, 'getMyDistributors').and.returnValue(
        of(mockDistributors)
      );

      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      effects.loadMyDistributors$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(DistributorManagementActions.loadMyDistributorsSuccess({ payload: mockDistributors }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call loadDistributors and dispatch loadMyDistributorsFailure when the service errors', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      const serviceSpy = spyOn(distributorManagementService, 'getMyDistributors').and.returnValue(
        throwError('Load myDistributors error')
      );
      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      actions$.next(DistributorManagementActions.loadMyDistributors({pageNumber: 1, pageSize: 1}));
      effects.loadMyDistributors$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(DistributorManagementActions.loadMyDistributorsFailure());

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call loadMyDistributors and map status before dispatch loadMyDistributorsSuccess action when service result is valid', () => {
      actions$.next(DistributorManagementActions.loadMyDistributors({pageNumber: 1, pageSize: 1}));

      const distributorManagementService = TestBed.inject(DistributorManagementService);

      spyOn(distributorManagementService, 'getMyDistributors').and.returnValue(of(mockDistributors));

      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      effects.loadMyDistributors$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(
        DistributorManagementActions.loadMyDistributorsSuccess({
          payload: mockDistributors as any,
        })
      );
    });

    it('should call loadMyDistributors and map status with trimmed status value', () => {
      const dummyDistributors = {
        items : [
          {
            distributorId: '1',
            distributorName: 'Distributor one',
            status: 'Authorized for Approval',
          }
        ],
        itemCount: 3,
        totalPages: 1,
        totalItems: 3,
        pageNumber: 1,
        pageSize: 1
      } as any;

      actions$.next(DistributorManagementActions.loadMyDistributors({pageNumber: 1, pageSize: 1}));

      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'getMyDistributors').and.returnValue(of(dummyDistributors));
      const effects = TestBed.inject(DistributorManagementEffects);
      const mapSpy = spyOn(effects, 'mapStatus');

      effects.loadMyDistributors$.subscribe();

      expect(mapSpy).toHaveBeenCalledWith('AuthorizedforApproval');
      expect(mapSpy).toHaveBeenCalledTimes(1);
    });

    it('should set status from SubmittedToDistributor to Submitted', () => {
      const dummyDistributors = {
        items : [
          {
            distributorId: '1',
            distributorName: 'Distributor one',
            status: 'SubmittedToDistributor',
          }
        ],
        itemCount: 3,
        totalPages: 1,
        totalItems: 3,
        pageNumber: 1,
        pageSize: 1
      } as any;

      const dummyDistributorsReturn = {
        items : [
          {
            distributorId: '1',
            distributorName: 'Distributor one',
            status: 'Submitted',
          }
        ],
        itemCount: 3,
        totalPages: 1,
        totalItems: 3,
        pageNumber: 1,
        pageSize: 1
      } as any;

      actions$.next(DistributorManagementActions.loadMyDistributors({pageNumber: 1, pageSize: 1}));

      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'getMyDistributors').and.returnValue(of(dummyDistributors));
      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      effects.loadMyDistributors$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(
        DistributorManagementActions.loadMyDistributorsSuccess({
          payload: dummyDistributorsReturn as any,
        })
      );
    });
  })

  describe('loadErpVendors', () => {
    it('should GET erpVendors and dispatch loadErpVendorsSuccess action', () => {
      const service = TestBed.inject(ContractorIntegrationService);
      const effects = TestBed.inject(DistributorManagementEffects);

      const expectedResult = mockErpVendorsResponse;
      service.getErpVendors = jasmine.createSpy('getErpVendors').and.returnValue(of(mockErpVendorsResponse));

      let result;
      effects.loadErpVendors$.subscribe((action) => (result = action));

      actions$.next(DistributorManagementActions.loadErpVendors({ pageNumber: 1, pageSize: 2 }));

      expect(service.getErpVendors).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DistributorManagementActions.loadErpVendorsSuccess({ erpVendors: expectedResult }));
    });

    it('should dispatch loadErpVendorsFailure action when error is thrown from getErpVendros on the service ', () => {
      const service = TestBed.inject(ContractorIntegrationService);
      const effects = TestBed.inject(DistributorManagementEffects);

      service.getErpVendors = jasmine.createSpy('getErpVendors').and.returnValue(throwError('error'));
      spyOn<any>(console, 'error');

      let result;
      effects.loadErpVendors$.subscribe((action) => (result = action));

      actions$.next(DistributorManagementActions.loadErpVendors({ pageNumber: 1, pageSize: 2 }));

      expect(service.getErpVendors).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DistributorManagementActions.loadErpVendorsFailure({ errorMessage: 'error' }));
    });
  });

  describe('updateRelationship', () => {
    it('should return an action when update relationship got success', () => {
      const service = TestBed.inject(RelationshipManagerService);
      const effects = TestBed.inject(DistributorManagementEffects);
      const response = {
        status: 204,
        statusText: 'No Content',
        ok: true,
        type: HttpEventType.Response
      } as HttpResponse<Object>;

      service.updateRelationship = jasmine.createSpy('updateRelationship').and.returnValue(of(response));

      let result;
      effects.updateRelationship$.subscribe((action) => (result = action));

      actions$.next(DistributorManagementActions.updateRelationship(
        {
          relationshipId: 'id',
          operations: [{op: 'add', path: '/erpVendorCode', value: '123' }] as UpdateRelationshipRequest[]
        }));

      expect(service.updateRelationship).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DistributorManagementActions.updateRelationshipSuccess());
    });

    it('should return an action when update relationship got failed', () => {
      const service = TestBed.inject(RelationshipManagerService);
      const effects = TestBed.inject(DistributorManagementEffects);
      const response = {
        status: 401,
        statusText: 'Unauthorized',
        ok: false,
        type: HttpEventType.Response,
        body: 'Error' as any
      } as HttpResponse<Object>;

      service.updateRelationship = jasmine.createSpy('updateRelationship').and.returnValue(of(response));

      let result;
      effects.updateRelationship$.subscribe((action) => (result = action));

      actions$.next(DistributorManagementActions.updateRelationship(
        {
          relationshipId: 'id',  operations: [{op: 'add', path: '/erpVendorCode', value: '123' }] as UpdateRelationshipRequest[]
        }));

      expect(service.updateRelationship).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DistributorManagementActions.updateRelationshipFailure({ errorMessage: 'Error' }));
    });

    it('should dispatch updateRelationshipFailure action when error is thrown from updateRelationship() on the service ', () => {
      const service = TestBed.inject(RelationshipManagerService);
      const effects = TestBed.inject(DistributorManagementEffects);

      service.updateRelationship = jasmine.createSpy('updateRelationship').and.returnValue(throwError('error'));
      spyOn<any>(console, 'error');

      let result;
      effects.updateRelationship$.subscribe((action) => (result = action));
      actions$.next(DistributorManagementActions.updateRelationship(
        {
          relationshipId: 'id',  operations: [{op: 'add', path: '/erpVendorCode', value: '123' }] as UpdateRelationshipRequest[]
        }));

      expect(service.updateRelationship).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DistributorManagementActions.updateRelationshipFailure({ errorMessage: 'error' }));
    });
  });

  describe('createRelationship', () => {
    it('should return an action when create relationship got success', () => {
      const createRelationshipRequest = {
        accountNumber: 'accountNumber',
        distributorId: 'distributorId',
        message: 'message'
      } as CreateRelationshipRequest;

      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      spyOn(relationshipManagerService, 'createRelationship').and.returnValue(of('relationshipId'));

      const effect = TestBed.inject(DistributorManagementEffects);
      const emits = [];

      effect.createRelationship$.subscribe((result) => emits.push(result));
      actions$.next(DistributorManagementActions.createRelationship({ createRelationshipRequest }));

      expect(emits[0]).toEqual(DistributorManagementActions.createRelationshipSuccess({ relationshipId: 'relationshipId' }));
      expect(relationshipManagerService.createRelationship).toHaveBeenCalledWith(createRelationshipRequest);
    });

    it('should return an action when create relationship got failure', () => {
      const createRelationshipRequest = {
        accountNumber: 'accountNumber',
        distributorId: 'distributorId',
        message: 'message'
      } as CreateRelationshipRequest;

      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      spyOn(relationshipManagerService, 'createRelationship').and.returnValue(throwError('error'));

      const effect = TestBed.inject(DistributorManagementEffects);
      const emits = [];

      effect.createRelationship$.subscribe((result) => emits.push(result));
      actions$.next(DistributorManagementActions.createRelationship({ createRelationshipRequest }));

      expect(emits[0]).toEqual(DistributorManagementActions.createRelationshipFailure({ errorMessage: 'error' }));
      expect(relationshipManagerService.createRelationship).toHaveBeenCalledWith(createRelationshipRequest);
    });
  });

  describe('deleteRelationship', () => {
    it('should return an action when delete relationship got success', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      const response = {
        status: 204,
        statusText: 'No Content',
        ok: true,
        type: HttpEventType.Response
      } as HttpResponse<Object>;

      spyOn(relationshipManagerService, 'deleteRelationship').withArgs('1').and.returnValue(of(response));
      const effects = TestBed.inject(DistributorManagementEffects);
      const emits = [];
      effects.deleteRelationship$.subscribe((result) => emits.push(result));

      actions$.next(
        DistributorManagementActions.deleteRelationship({
          relationshipId: '1',
        })
      );

      expect(emits[0]).toEqual(DistributorManagementActions.deleteRelationshipSuccess({ relationshipId: '1' }));
    });

    it('should return an action when delete relationship got failed', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      const response = {
        status: 401,
        statusText: 'Unauthorized',
        ok: false,
        type: HttpEventType.Response,
        body: 'unauthorized error'
      } as HttpResponse<string>;

      spyOn(relationshipManagerService, 'deleteRelationship').withArgs('1').and.returnValue(of(response));
      const effects = TestBed.inject(DistributorManagementEffects);
      const emits = [];
      effects.deleteRelationship$.subscribe((result) => emits.push(result));

      actions$.next(
        DistributorManagementActions.deleteRelationship({
          relationshipId: '1',
        })
      );

      expect(emits[0]).toEqual(DistributorManagementActions.deleteRelationshipFailure({ errorMessage: "unauthorized error" }));
    });

    it('should return an action when delete relationship throws error', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      spyOn(relationshipManagerService, 'deleteRelationship').withArgs('1').and.returnValue(throwError('error'));

      const effects = TestBed.inject(DistributorManagementEffects);
      const emits = [];
      effects.deleteRelationship$.subscribe((result) => emits.push(result));

      actions$.next(
        DistributorManagementActions.deleteRelationship({
          relationshipId: '1',
        })
      );

      expect(emits[0]).toEqual(DistributorManagementActions.deleteRelationshipFailure({ errorMessage: "error" }));
    });
  });
});
