import { TestBed } from '@angular/core/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';

import { DistributorManagementEffects } from './distributor-management.effects';
import * as DistributorManagementActions from './distributor-management.actions';
import { DistributorManagementService } from '../services/distributor-management.service';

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

  beforeEach(() => {
    const distributorManagementServiceStub = MockService(DistributorManagementService, {
      getMyDistributors: () => EMPTY,
    });
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        DistributorManagementEffects,
        { provide: DistributorManagementService, useFactory: () => distributorManagementServiceStub },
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
});
