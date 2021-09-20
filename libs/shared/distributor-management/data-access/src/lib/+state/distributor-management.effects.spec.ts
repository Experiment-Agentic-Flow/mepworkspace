import { TestBed } from '@angular/core/testing';
import { hot } from '@nrwl/angular/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';

import { TranslocoTestingModule } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';

import { DistributorManagementEffects } from './distributor-management.effects';
import * as DistributorManagementActions from './distributor-management.actions';
import { Distributor, DistributorManagementFacade } from '../..';
import { DistributorManagementService } from '../distributor-management.service';

describe('DistributorManagementEffects', () => {
  let actions$: ReplaySubject<any>;

  const toastServiceStub = MockService(ToastService);
  const distributorManagementServiceStub = MockService(DistributorManagementService);
  const distributorManagementFacadeStub = MockService(DistributorManagementFacade);

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DistributorManagementEffects,
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: DistributorManagementService, useFactory: () => distributorManagementServiceStub },
        { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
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

    it('should call loadAnnotationsForDrawing() method and dispatch loadDrawingAnnotationsError when the service errors', () => {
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

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      actions$.next(DistributorManagementActions.loadMyDistributors());

      const distributorManagementService = TestBed.inject(DistributorManagementService);

      const serviceSpy = spyOn(distributorManagementService, 'getMyDistributors').and.returnValue(
        throwError('Load distributors error')
      );
      const effects = TestBed.inject(DistributorManagementEffects);

      const emits = [];
      effects.loadMyDistributors$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(DistributorManagementActions.loadMyDistributorsFailure());

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });
  });
});
