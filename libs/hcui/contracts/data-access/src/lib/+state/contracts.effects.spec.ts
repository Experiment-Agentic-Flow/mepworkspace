import { TestBed } from '@angular/core/testing';
import { Observable, of } from 'rxjs';
import { ContractsEffects } from './contracts.effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { ContractsService } from '../services/contracts.service';
import { ContractsFacade } from './contracts.facade';
import { Contract } from '../models/contract';
import { ContractStatus } from '../models/contract-status';
import * as ContractsActions from './contracts.actions';
import { hot, cold } from '@nrwl/angular/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';

describe('ContractsEffects', () => {
  let actions$: Observable<any>;
  let effects: ContractsEffects;
  let contractsService: jasmine.SpyObj<ContractsService>;

  const contractsFacadeStub = <any>{
    get contracts$() {
      return of([]);
    },
  };

  const toastServiceStub = <any>{
    error(message: string) {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ContractsEffects,
        provideMockActions(() => actions$),
        {
          provide: ContractsService,
          useValue: {
            getContracts: jasmine.createSpy(),
            createContract: jasmine.createSpy(),
          },
        },
        { provide: ContractsFacade, useFactory: () => contractsFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
      ],
    });
  });

  describe('loadContracts$', () => {
    it('should dispatch an action which contains a list of contracts as payload when the service returns an observable of contracts', () => {
      effects = TestBed.inject(ContractsEffects);
      contractsService = TestBed.inject(ContractsService) as jasmine.SpyObj<ContractsService>;
      const dummyContracts: Contract[] = [
        {
          id: '1',
          name: 'test 1',
          description: 'description 1',
          creationDate: new Date('02/01/2021'),
          status: ContractStatus.InProgress,
        },
        {
          id: '2',
          name: 'test 2',
          description: 'description 2',
          creationDate: new Date('02/03/2021'),
          status: ContractStatus.Done,
        },
      ];

      const action = ContractsActions.loadContracts();
      const outcome = ContractsActions.loadContractsSuccess({ payload: dummyContracts });

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: dummyContracts });
      contractsService.getContracts.and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.loadContracts$).toBeObservable(expected);
    });

    it('should dispatch a load contracts failure action when the service returns an error and notify the user', () => {
      effects = TestBed.inject(ContractsEffects);
      contractsService = TestBed.inject(ContractsService) as jasmine.SpyObj<ContractsService>;
      const error = 'Network communication error';
      const action = ContractsActions.loadContracts();
      const outcome = ContractsActions.loadContractsFailure();

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      contractsService.getContracts.and.returnValue(response);

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const expected = cold('--b', { b: outcome });
      expect(effects.loadContracts$).toBeObservable(expected);
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('createContract$', () => {
    it('should dispatch a create contract success action when service returns observable of contract', () => {
      effects = TestBed.inject(ContractsEffects);
      const contractsService = TestBed.inject(ContractsService) as jasmine.SpyObj<ContractsService>;

      const contract: Contract = {
        id: '01',
        description: 'test description',
        name: 'test name',
        creationDate: null,
        status: null,
      };
      const action = ContractsActions.createContract({ payload: contract });
      const outcome = ContractsActions.createContractSuccess({ payload: contract });
      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: contract });
      const expected = cold('--b', { b: outcome });

      contractsService.createContract.and.returnValue(response);

      expect(effects.createContract$).toBeObservable(expected);
      expect(contractsService.createContract).toHaveBeenCalledTimes(1);
    });

    it('should dispatch a create contract failure action when service returns an error', () => {
      effects = TestBed.inject(ContractsEffects);
      const contractsService = TestBed.inject(ContractsService) as jasmine.SpyObj<ContractsService>;
      const contract: Contract = {
        id: '01',
        description: 'test description',
        name: 'test name',
        creationDate: null,
        status: null,
      };

      const error = 'Network communication error';
      
      contractsService.createContract.and.returnValue(cold('-#|', {}, error));

      actions$ = hot('-a', { a: ContractsActions.createContract({ payload: contract }) });
      const expected = cold('--b', { b: ContractsActions.createContractFailure() });

      expect(effects.createContract$).toBeObservable(expected);
      expect(contractsService.createContract).toHaveBeenCalledTimes(1);
    });
  });
});
