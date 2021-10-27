import { TestBed } from '@angular/core/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';

import { DistributorManagementEffects } from './distributor-management.effects';
import * as DistributorManagementActions from './distributor-management.actions';
import { DistributorManagementService } from '../distributor-management.service';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorManagementEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    const distributorManagementServiceStub = MockService(DistributorManagementService, {
      getMyDistributors: () => EMPTY,
      searchDistributors: () => EMPTY,
      deleteDistributor: () => EMPTY,
      submitConnectionRequest: () => EMPTY,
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
  });

  describe('searchDistributors$', () => {
    it('should call searchDistributors and dispatch searchDistributorsSuccess action when service result is valid', () => {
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

      const payload = { zipCode: '12345', distance: 5, industry: 'Electrical' };
      actions$.next(DistributorManagementActions.searchDistributors({ payload: payload }));

      const distributorManagementService = TestBed.inject(DistributorManagementService);

      const serviceSpy = spyOn(distributorManagementService, 'searchDistributors').and.returnValue(
        of(dummyDistributors)
      );

      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      effects.searchDistributors$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(DistributorManagementActions.searchDistributorsSuccess({ payload: dummyDistributors }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call searchDistributors and dispatch searchDistributorsFailure when the service errors', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      const serviceSpy = spyOn(distributorManagementService, 'searchDistributors').and.returnValue(
        throwError('Search distributors error')
      );
      const effects = TestBed.inject(DistributorManagementEffects);

      const payload = { zipCode: '12345', distance: 5, industry: 'Electrical' };
      const emits = [];
      actions$.next(DistributorManagementActions.searchDistributors({ payload: payload }));
      effects.searchDistributors$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(DistributorManagementActions.searchDistributorsFailure());

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteDistributor$', () => {
    it('should dispatch success action when delete distributor got success', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor').withArgs('1').and.returnValue(of(false));
      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      effects.deleteDistributor$.subscribe(
        (result) => {
          emits.push(result);
        },
        () => {}
      );
      actions$.next(DistributorManagementActions.deleteDistributor({ payload: '1' }));

      expect(emits[0]).toEqual(DistributorManagementActions.deleteDistributorSuccess({ payload: '1' }));
    });

    it('should dispatch failure action when delete distributor got failed', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor')
        .withArgs('1')
        .and.returnValue(throwError('failed to delete distributor'));
      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      effects.deleteDistributor$.subscribe(
        (result) => {
          emits.push(result);
        },
        () => {}
      );
      actions$.next(DistributorManagementActions.deleteDistributor({ payload: '1' }));

      expect(emits[0]).toEqual(DistributorManagementActions.deleteDistributorFailure());
    });
  });

  describe('submitConnectionRequest$', () => {
    it('should call submitConnectionRequest and dispatch submitConnectionRequestSuccess action when service result is valid', () => {
      const dummyDistributor: Distributor = <any>{
        distributorId: '1',
        distributorName: 'Distributor one',
      };
      const payload = { distributor: dummyDistributor, accountNumber: '123', distributorMessage: 'Test' };
      actions$.next(DistributorManagementActions.submitConnectionRequest({ payload: payload }));

      const distributorManagementService = TestBed.inject(DistributorManagementService);

      const serviceSpy = spyOn(distributorManagementService, 'submitConnectionRequest').and.returnValue(
        of(<any>{ ...dummyDistributor })
      );

      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      effects.submitConnectionRequest$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(
        DistributorManagementActions.submitConnectionRequestSuccess({
          payload: { distributor: dummyDistributor, accountNumber: '123' },
        })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call submitConnectionRequest and dispatch submitConnectionRequestFailure when the service errors', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      const serviceSpy = spyOn(distributorManagementService, 'submitConnectionRequest').and.returnValue(
        throwError('Submit connection request error')
      );
      const effects = TestBed.inject(DistributorManagementEffects);

      const dummyDistributor: Distributor = <any>{
        distributorId: '1',
        distributorName: 'Distributor one',
      };
      const payload = { distributor: dummyDistributor, accountNumber: '123', distributorMessage: 'Test' };
      const emits = [];
      actions$.next(DistributorManagementActions.submitConnectionRequest({ payload: payload }));
      effects.submitConnectionRequest$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(DistributorManagementActions.submitConnectionRequestFailure());

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });
});
