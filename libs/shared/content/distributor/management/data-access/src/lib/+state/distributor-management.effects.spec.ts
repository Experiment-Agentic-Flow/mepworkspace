import { TestBed } from '@angular/core/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';

import { DistributorManagementEffects } from './distributor-management.effects';
import * as DistributorManagementActions from './distributor-management.actions';
import { DistributorManagementService } from '../services/distributor-management.service';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorManagementEffects', () => {
  let actions$: ReplaySubject<any>;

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

  describe('loadMyDistributors$', () => {
    it('should call loadMyDistributors and dispatch loadMyDistributorsSuccess action when service result is valid', () => {
      const dummyDistributors: MyDistributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
          status: 'xyz',
        },
        {
          distributorId: '2',
          distributorName: 'Distributor two',
          status: 'abc',
        },
      ];

      actions$.next(DistributorManagementActions.loadMyDistributors());

      const distributorManagementService = TestBed.inject(DistributorManagementService);

      const serviceSpy = spyOn(distributorManagementService, 'getMyDistributors').and.returnValue(
        of(dummyDistributors)
      );

      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      effects.loadMyDistributors$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(DistributorManagementActions.loadMyDistributorsSuccess({ payload: dummyDistributors }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call loadMyDistributors and dispatch loadMyDistributorsFailure when the service errors', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      const serviceSpy = spyOn(distributorManagementService, 'getMyDistributors').and.returnValue(
        throwError('Load distributors error')
      );
      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      actions$.next(DistributorManagementActions.loadMyDistributors());
      effects.loadMyDistributors$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(DistributorManagementActions.loadMyDistributorsFailure());

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call loadMyDistributors and map status before dispatch loadMyDistributorsSuccess action when service result is valid', () => {
      const dummyDistributors: MyDistributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
          status: 'Authorized for Approval',
        },
        {
          distributorId: '2',
          distributorName: 'Distributor two',
          status: 'Contractor Requested',
        },
        ,
        {
          distributorId: '3',
          distributorName: 'Distributor three',
          status: 'Approved',
        },
      ];

      actions$.next(DistributorManagementActions.loadMyDistributors());

      const distributorManagementService = TestBed.inject(DistributorManagementService);

      spyOn(distributorManagementService, 'getMyDistributors').and.returnValue(of(dummyDistributors));

      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      effects.loadMyDistributors$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(
        DistributorManagementActions.loadMyDistributorsSuccess({
          payload: [
            {
              distributorId: '1',
              distributorName: 'Distributor one',
              status: 'SubmittedtoDistributor',
            },
            {
              distributorId: '2',
              distributorName: 'Distributor two',
              status: 'SubmittedtoDistributor',
            },
            ,
            {
              distributorId: '3',
              distributorName: 'Distributor three',
              status: 'Approved',
            },
          ] as any,
        })
      );
    });

    it('should call loadMyDistributors and map status with trimmed status value', () => {
      const dummyDistributors: MyDistributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
          status: 'Authorized for Approval',
        },
      ];

      actions$.next(DistributorManagementActions.loadMyDistributors());

      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'getMyDistributors').and.returnValue(of(dummyDistributors));
      const effects = TestBed.inject(DistributorManagementEffects);
      const mapSpy = spyOn(effects, 'mapStatus');

      effects.loadMyDistributors$.subscribe();

      expect(mapSpy).toHaveBeenCalledWith('AuthorizedforApproval');
      expect(mapSpy).toHaveBeenCalledTimes(1);
    });
  });
});
