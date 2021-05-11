import { TestBed } from '@angular/core/testing';

import { ReplaySubject, of, throwError } from 'rxjs';

import { provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';

import { ContractsEffects } from './contracts.effects';
import * as ContractsActions from './contracts.actions';
import { ContractsService } from '../services/contracts.service';

import { MockService } from 'ng-mocks';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';

describe('Content Search Effects', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const initialState = {
      contracts: {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ContractsEffects,
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
        { provide: ContractsService, useFactory: () => MockService(ContractsService) },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
      ],
    });
  });

  describe('loadContracts$', () => {
    it('should load contracts', () => {
      const contractsService = TestBed.inject(ContractsService);
      const contracts = [
        {
          id: '1',
        },
        {
          id: '2',
        },
      ];
      spyOn(contractsService, 'getContracts').and.returnValue(of(<any>contracts));
      const subject = TestBed.inject(ContractsEffects);
      const emits = [];
      subject.loadContracts$.subscribe(
        (result) => {
          emits.push(result);
        },
        () => {}
      );

      // Act
      actions$.next(ContractsActions.loadContracts());

      // Assert
      expect(emits[0]).toEqual(ContractsActions.loadContractsSuccess({ payload: <any>contracts }));
    });

    it('should catch an error while loading contracts', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('contracts.failedLoadContracts')
        .and.returnValue('failedLoadContracts');
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const contractsService = TestBed.inject(ContractsService);
      spyOn(contractsService, 'getContracts').and.returnValues(throwError('Error'));
      const subject = TestBed.inject(ContractsEffects);
      const emits = [];
      subject.loadContracts$.subscribe(
        (result) => {
          emits.push(result);
        },
        () => {}
      );

      // Act
      actions$.next(ContractsActions.loadContracts());

      // Assert
      expect(emits[0]).toEqual(ContractsActions.loadContractsFailure());
      expect(toastService.error).toHaveBeenCalledWith('failedLoadContracts');
    });
  });

  describe('createContract$', () => {
    it('should create contracts', () => {
      const contractsService = TestBed.inject(ContractsService);
      const contract = [
        {
          id: '1',
        },
      ];
      spyOn(contractsService, 'createContract')
        .withArgs(contract)
        .and.returnValue(of(<any>contract));
      const subject = TestBed.inject(ContractsEffects);
      const emits = [];
      subject.createContract$.subscribe(
        (result) => {
          emits.push(result);
        },
        () => {}
      );

      // Act
      actions$.next(ContractsActions.createContract({ payload: <any>contract }));

      // Assert
      expect(emits[0]).toEqual(ContractsActions.createContractSuccess({ payload: <any>contract }));
    });

    it('should catch an error while creating contracts', () => {
      const contract = [
        {
          id: '1',
        },
      ];
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('contracts.failedCreateContract')
        .and.returnValue('failedCreateContract');
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const contractsService = TestBed.inject(ContractsService);
      spyOn(contractsService, 'createContract').withArgs(contract).and.returnValues(throwError('Error'));
      const subject = TestBed.inject(ContractsEffects);
      const emits = [];
      subject.createContract$.subscribe(
        (result) => {
          emits.push(result);
        },
        () => {}
      );

      // Act
      actions$.next(ContractsActions.createContract({ payload: <any>contract }));
      // Assert
      expect(emits[0]).toEqual(ContractsActions.createContractFailure());
      expect(toastService.error).toHaveBeenCalledWith('failedCreateContract');
    });
  });
});
