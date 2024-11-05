import { TestBed } from '@angular/core/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';

import { DistributorManagementEffects } from './distributor-management.effects';
import * as DistributorManagementActions from './distributor-management.actions';
import { ContractorIntegrationService } from '../services/contractor-integration.service';
import {
  ContactResponse,
  CreateContactRequest,
  CreateRelationshipRequest,
  ErpVendorResponse,
  Paginated,
  RelationshipStatus,
  UpdateRelationshipRequest,
} from '@hcworkspace/shared/content/distributor/management/model';
import { RelationshipManagerService } from '../services/relationship-manager.service';
import { HttpEventType, HttpResponse } from '@angular/common/http';

describe('DistributorManagementEffects', () => {
  let actions$: ReplaySubject<any>;
  let mockRelationships;
  let mockErpVendorsResponse;
  let mockContacts;

  beforeEach(() => {
    mockRelationships = {
      items: [
        {
          relationship: {
            id: '1',
            distributor: {
              id: 'distributor-id-1',
              name: 'Distributor one',
              url: 'url-test',
            },
            contractor: {
              id: 'contractor-id-1',
              name: 'Contractor one',
              url: 'url-test',
            },
            status: RelationshipStatus.Approved,
            statusUtc: new Date(),
          },
          erpVendorCode: '1234',
        },
        {
          relationship: {
            id: '2',
            distributor: {
              id: 'distributor-id-2',
              name: 'Distributor two',
              url: 'url-test',
            },
            contractor: {
              id: 'contractor-id-2',
              name: 'Contractor two',
              url: 'url-test',
            },
            status: RelationshipStatus.SubmittedToDistributor,
            statusUtc: new Date(),
          },
          erpVendorCode: '123',
        },
        {
          relationship: {
            id: '3',
            distributor: {
              id: 'distributor-id-3',
              name: 'Distributor three',
              url: 'url-test',
            },
            contractor: {
              id: 'contractor-id-3',
              name: 'Contractor three',
              url: 'url-test',
            },
            status: RelationshipStatus.Approved,
            statusUtc: new Date(),
          },
          erpVendorCode: '12345',
        },
      ],
      itemCount: 3,
      totalPages: 1,
      totalItems: 3,
      pageNumber: 1,
      pageSize: 1,
    } as any;

    mockErpVendorsResponse = {
      itemCount: 2,
      items: [
        {
          name: 'erpVendorName-1',
          erpVendorCode: 'erpVendorCode-1',
        },
        {
          name: 'erpVendorName-2',
          erpVendorCode: 'erpVendorCode-2',
        },
      ] as ErpVendorResponse[],
      pageNumber: 1,
      pageSize: 2,
      totalItems: 2,
      totalPages: 1,
    } as Paginated<ErpVendorResponse>;

    mockContacts = {
      itemCount: 2,
      items: [
        {
          id: 'contact-1',
          relationshipId: 'relationshipId-1',
          email: 'email-1',
        },
        {
          id: 'contact-2',
          relationshipId: 'erpVendorName-2',
          email: 'email-2',
        },
      ] as ContactResponse[],
      pageNumber: 1,
      pageSize: 2,
      totalItems: 2,
      totalPages: 1,
    } as Paginated<ContactResponse>;

    const contractorIntegrationService = MockService(ContractorIntegrationService, {
      getErpVendors: () => EMPTY,
    });

    const relationshipManagerService = MockService(RelationshipManagerService, {
      updateRelationship: () => EMPTY,
      createRelationship: () => EMPTY,
      getRelationships: () => EMPTY,
      deleteRelationship: () => EMPTY,
      getContacts: () => EMPTY,
      createContact: () => EMPTY,
      deleteContact: () => EMPTY,
    });

    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        DistributorManagementEffects,
        { provide: ContractorIntegrationService, useFactory: () => contractorIntegrationService },
        { provide: RelationshipManagerService, useFactory: () => relationshipManagerService },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('loadRelationships', () => {
    it('should call loadRelationships and dispatch loadRelationshipsSuccess action when service result is valid', () => {
      actions$.next(
        DistributorManagementActions.loadRelationships({
          pageNumber: 1,
          pageSize: 1,
          status: RelationshipStatus.Approved,
        })
      );

      const relationshipManagerService = TestBed.inject(RelationshipManagerService);

      const serviceSpy = jest
        .spyOn(relationshipManagerService, 'getRelationships')
        .mockReturnValue(of(mockRelationships));

      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      effects.loadRelationships$.subscribe((result) => emits.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call loadRelationships and dispatch loadRelationshipsFailure when the service errors', () => {
      const error = 'Load relationships error';
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      const serviceSpy = jest.spyOn(relationshipManagerService, 'getRelationships').mockReturnValue(throwError(error));
      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      actions$.next(
        DistributorManagementActions.loadRelationships({
          pageNumber: 1,
          pageSize: 1,
          status: RelationshipStatus.Approved,
        })
      );
      effects.loadRelationships$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(DistributorManagementActions.loadRelationshipsFailure({ errorMessage: error }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call loadRelationships and map status before dispatch loadRelationshipsSuccess action when service result is valid', () => {
      actions$.next(
        DistributorManagementActions.loadRelationships({
          pageNumber: 1,
          pageSize: 1,
          status: RelationshipStatus.Approved,
        })
      );

      const relationshipManagerService = TestBed.inject(RelationshipManagerService);

      jest.spyOn(relationshipManagerService, 'getRelationships').mockReturnValue(of(mockRelationships));

      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      effects.loadRelationships$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(
        DistributorManagementActions.loadRelationshipsSuccess({
          relationships: mockRelationships as any,
        })
      );
    });

    it('should call loadRelationships and map status with trimmed status value', () => {
      const dummyRelationships = {
        items: [
          {
            relationship: {
              id: '4',
              distributor: {
                id: 'distributor-id-4',
                name: 'Distributor four',
                url: 'url-test',
              },
              status: 'Authorized for Approval',
            },
          },
        ],
        itemCount: 3,
        totalPages: 1,
        totalItems: 3,
        pageNumber: 1,
        pageSize: 1,
      } as any;

      actions$.next(
        DistributorManagementActions.loadRelationships({
          pageNumber: 1,
          pageSize: 1,
          status: RelationshipStatus.Approved,
        })
      );

      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      jest.spyOn(relationshipManagerService, 'getRelationships').mockReturnValue(of(dummyRelationships));
      const effects = TestBed.inject(DistributorManagementEffects);
      const mapSpy = jest.spyOn(effects, 'mapStatus');

      effects.loadRelationships$.subscribe();

      expect(mapSpy).toHaveBeenCalledWith('AuthorizedforApproval');
      expect(mapSpy).toHaveBeenCalledTimes(1);
    });

    it('should set status from SubmittedToDistributor to Submitted', () => {
      const dummyRelationships = {
        items: [
          {
            relationship: {
              id: '4',
              distributor: {
                id: 'distributor-id-4',
                name: 'Distributor four',
                url: 'url-test',
              },
              status: 'SubmittedToDistributor',
            },
            erpVendorCode: 'erpVendorCode',
          },
        ],
        itemCount: 3,
        totalPages: 1,
        totalItems: 3,
        pageNumber: 1,
        pageSize: 1,
      } as any;

      const dummyRelationshipsReturn = {
        items: [
          {
            id: '4',
            distributor: {
              id: 'distributor-id-4',
              name: 'Distributor four',
              url: 'url-test',
            },
            status: 'Submitted',
            erpVendorCode: 'erpVendorCode',
          },
        ],
        itemCount: 3,
        totalPages: 1,
        totalItems: 3,
        pageNumber: 1,
        pageSize: 1,
      } as any;

      actions$.next(
        DistributorManagementActions.loadRelationships({
          pageNumber: 1,
          pageSize: 1,
          status: RelationshipStatus.Approved,
        })
      );

      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      jest.spyOn(relationshipManagerService, 'getRelationships').mockReturnValue(of(dummyRelationships));
      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      effects.loadRelationships$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(
        DistributorManagementActions.loadRelationshipsSuccess({
          relationships: dummyRelationshipsReturn as any,
        })
      );
    });
  });

  describe('loadErpVendors', () => {
    it('should GET erpVendors and dispatch loadErpVendorsSuccess action', () => {
      const service = TestBed.inject(ContractorIntegrationService);
      const effects = TestBed.inject(DistributorManagementEffects);

      const expectedResult = mockErpVendorsResponse;
      service.getErpVendors = jest.fn().mockReturnValue(of(mockErpVendorsResponse));

      let result;
      effects.loadErpVendors$.subscribe((action) => (result = action));

      actions$.next(DistributorManagementActions.loadErpVendors({ pageNumber: 1, pageSize: 2 }));

      expect(service.getErpVendors).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DistributorManagementActions.loadErpVendorsSuccess({ erpVendors: expectedResult }));
    });

    it('should dispatch loadErpVendorsFailure action when error is thrown from getErpVendros on the service ', () => {
      const service = TestBed.inject(ContractorIntegrationService);
      const effects = TestBed.inject(DistributorManagementEffects);

      service.getErpVendors = jest.fn().mockReturnValue(throwError('error'));
      jest.spyOn(console, 'error').mockImplementation(() => {});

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
        type: HttpEventType.Response,
      } as HttpResponse<Object>;

      service.updateRelationship = jest.fn().mockReturnValue(of(response));

      let result;
      effects.updateRelationship$.subscribe((action) => (result = action));

      actions$.next(
        DistributorManagementActions.updateRelationship({
          relationshipId: 'id',
          operations: [{ op: 'add', path: '/erpVendorCode', value: '123' }] as UpdateRelationshipRequest[],
        })
      );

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
        body: 'Error' as any,
      } as HttpResponse<Object>;

      service.updateRelationship = jest.fn().mockReturnValue(of(response));

      let result;
      effects.updateRelationship$.subscribe((action) => (result = action));

      actions$.next(
        DistributorManagementActions.updateRelationship({
          relationshipId: 'id',
          operations: [{ op: 'add', path: '/erpVendorCode', value: '123' }] as UpdateRelationshipRequest[],
        })
      );

      expect(service.updateRelationship).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DistributorManagementActions.updateRelationshipFailure({ errorMessage: 'Error' }));
    });

    it('should dispatch updateRelationshipFailure action when error is thrown from updateRelationship() on the service ', () => {
      const service = TestBed.inject(RelationshipManagerService);
      const effects = TestBed.inject(DistributorManagementEffects);

      service.updateRelationship = jest.fn().mockReturnValue(throwError('error'));
      jest.spyOn(console, 'error').mockImplementation(() => {});

      let result;
      effects.updateRelationship$.subscribe((action) => (result = action));
      actions$.next(
        DistributorManagementActions.updateRelationship({
          relationshipId: 'id',
          operations: [{ op: 'add', path: '/erpVendorCode', value: '123' }] as UpdateRelationshipRequest[],
        })
      );

      expect(service.updateRelationship).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DistributorManagementActions.updateRelationshipFailure({ errorMessage: 'error' }));
    });
  });

  describe('createRelationship', () => {
    it('should return an action when create relationship got success', () => {
      const createRelationshipRequest = {
        accountNumber: 'accountNumber',
        distributorId: 'distributorId',
        message: 'message',
      } as CreateRelationshipRequest;

      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      jest.spyOn(relationshipManagerService, 'createRelationship').mockReturnValue(of('relationshipId'));

      const effect = TestBed.inject(DistributorManagementEffects);
      const emits = [];

      effect.createRelationship$.subscribe((result) => emits.push(result));
      actions$.next(DistributorManagementActions.createRelationship({ createRelationshipRequest }));

      expect(emits[0]).toEqual(
        DistributorManagementActions.createRelationshipSuccess({ relationshipId: 'relationshipId' })
      );
      expect(relationshipManagerService.createRelationship).toHaveBeenCalledWith(createRelationshipRequest);
    });

    it('should return an action when create relationship got failure', () => {
      const createRelationshipRequest = {
        accountNumber: 'accountNumber',
        distributorId: 'distributorId',
        message: 'message',
      } as CreateRelationshipRequest;

      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      jest.spyOn(relationshipManagerService, 'createRelationship').mockReturnValue(throwError('error'));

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
        type: HttpEventType.Response,
      } as HttpResponse<Object>;

      jest.spyOn(relationshipManagerService, 'deleteRelationship').mockImplementation((arg) => {
        if (arg === '1') {
          return of(response);
        }
      });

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
        body: 'unauthorized error',
      } as HttpResponse<string>;

      jest.spyOn(relationshipManagerService, 'deleteRelationship').mockImplementation((arg) => {
        if (arg === '1') {
          return of(response);
        }
      });

      const effects = TestBed.inject(DistributorManagementEffects);
      const emits = [];
      effects.deleteRelationship$.subscribe((result) => emits.push(result));

      actions$.next(
        DistributorManagementActions.deleteRelationship({
          relationshipId: '1',
        })
      );

      expect(emits[0]).toEqual(
        DistributorManagementActions.deleteRelationshipFailure({ errorMessage: 'unauthorized error' })
      );
    });

    it('should return an action when delete relationship throws error', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      jest.spyOn(relationshipManagerService, 'deleteRelationship').mockImplementation((arg) => {
        if (arg === '1') {
          return throwError('error');
        }
      });
      const effects = TestBed.inject(DistributorManagementEffects);
      const emits = [];
      effects.deleteRelationship$.subscribe((result) => emits.push(result));

      actions$.next(
        DistributorManagementActions.deleteRelationship({
          relationshipId: '1',
        })
      );

      expect(emits[0]).toEqual(DistributorManagementActions.deleteRelationshipFailure({ errorMessage: 'error' }));
    });
  });

  describe('loadContacts', () => {
    it('should GET contacts and dispatch loadContactsSuccess action', () => {
      const service = TestBed.inject(RelationshipManagerService);
      const effects = TestBed.inject(DistributorManagementEffects);

      const expectedResult = mockContacts;
      service.getContacts = jest.fn().mockReturnValue(of(mockContacts));

      let result;
      effects.loadContacts$.subscribe((action) => (result = action));

      actions$.next(DistributorManagementActions.loadContacts({ pageNumber: 1, pageSize: 2, distributorId: '' }));

      expect(service.getContacts).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DistributorManagementActions.loadContactsSuccess({ contacts: expectedResult }));
    });

    it('should dispatch loadContactsFailure action when error is thrown from getContacts on the service ', () => {
      const service = TestBed.inject(RelationshipManagerService);
      const effects = TestBed.inject(DistributorManagementEffects);

      service.getContacts = jest.fn().mockReturnValue(throwError('error'));

      jest.spyOn(console, 'error').mockImplementation(() => {});

      let result;
      effects.loadContacts$.subscribe((action) => (result = action));

      actions$.next(DistributorManagementActions.loadContacts({ pageNumber: 1, pageSize: 2, distributorId: '' }));

      expect(service.getContacts).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DistributorManagementActions.loadContactsFailure({ errorMessage: 'error' }));
    });
  });

  describe('createContact', () => {
    it('should return an action when create contact got success', () => {
      const createContactRequest = {
        relationshipId: 'relationshipId',
        email: 'email',
      } as CreateContactRequest;

      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      jest.spyOn(relationshipManagerService, 'createContact').mockReturnValue(of('contactId'));

      const effect = TestBed.inject(DistributorManagementEffects);
      const emits = [];

      effect.createContact$.subscribe((result) => emits.push(result));
      actions$.next(DistributorManagementActions.createContact({ createContactRequest }));

      expect(emits[0]).toEqual(DistributorManagementActions.createContactSuccess({ contactId: 'contactId' }));
      expect(relationshipManagerService.createContact).toHaveBeenCalledWith(createContactRequest);
    });

    it('should return an action when create contact got failure', () => {
      const createContactRequest = {
        relationshipId: 'relationshipId',
        email: 'email',
      } as CreateContactRequest;

      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      jest.spyOn(relationshipManagerService, 'createContact').mockReturnValue(throwError('error'));

      const effect = TestBed.inject(DistributorManagementEffects);
      const emits = [];

      effect.createContact$.subscribe((result) => emits.push(result));
      actions$.next(DistributorManagementActions.createContact({ createContactRequest }));

      expect(emits[0]).toEqual(DistributorManagementActions.createContactFailure({ errorMessage: 'error' }));
      expect(relationshipManagerService.createContact).toHaveBeenCalledWith(createContactRequest);
    });
  });

  describe('deleteContact', () => {
    it('should return an action when delete contact got success', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      const response = {
        status: 204,
        statusText: 'No Content',
        ok: true,
        type: HttpEventType.Response,
      } as HttpResponse<Object>;

      jest.spyOn(relationshipManagerService, 'deleteContact').mockImplementation((arg) => {
        if (arg === '1') {
          return of(response);
        }
      });
      const effects = TestBed.inject(DistributorManagementEffects);
      const emits = [];
      effects.deleteContact$.subscribe((result) => emits.push(result));

      actions$.next(
        DistributorManagementActions.deleteContact({
          contactId: '1',
        })
      );

      expect(emits[0]).toEqual(DistributorManagementActions.deleteContactSuccess({ contactId: '1' }));
    });

    it('should return an action when delete contact got failed', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      const response = {
        status: 401,
        statusText: 'Unauthorized',
        ok: false,
        type: HttpEventType.Response,
        body: 'unauthorized error',
      } as HttpResponse<string>;

      jest.spyOn(relationshipManagerService, 'deleteContact').mockImplementation((arg) => {
        if (arg === '1') {
          return of(response);
        }
      });
      const effects = TestBed.inject(DistributorManagementEffects);
      const emits = [];
      effects.deleteContact$.subscribe((result) => emits.push(result));

      actions$.next(
        DistributorManagementActions.deleteContact({
          contactId: '1',
        })
      );

      expect(emits[0]).toEqual(
        DistributorManagementActions.deleteContactFailure({ errorMessage: 'unauthorized error' })
      );
    });

    it('should return an action when delete contact throws error', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      jest.spyOn(relationshipManagerService, 'deleteContact').mockImplementation((arg) => {
        if (arg === '1') {
          return throwError('error');
        }
      });

      const effects = TestBed.inject(DistributorManagementEffects);
      const emits = [];
      effects.deleteContact$.subscribe((result) => emits.push(result));

      actions$.next(
        DistributorManagementActions.deleteContact({
          contactId: '1',
        })
      );

      expect(emits[0]).toEqual(DistributorManagementActions.deleteContactFailure({ errorMessage: 'error' }));
    });
  });
});
