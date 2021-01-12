import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { ContractsFacade } from '../+state/contracts.facade';
import { ContractsResolverService } from './contracts-resolver.service';
import * as ContractsActions from '../+state/contracts.actions';

describe('ContractsResolverService', () => {
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();
    const contractsFacade: ContractsFacade = <any>{
      loadContracts() {},
      loadedContractsStatus$: new BehaviorSubject(false)
    };
    const storeStub = {
      dispatch() {}
    };

    TestBed.configureTestingModule({
      providers: [
        ContractsResolverService,
        { provide: ContractsFacade, useFactory: () => contractsFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    });
  });

  it('should be created', () => {
    const contractsResolverService: ContractsResolverService = TestBed.inject(ContractsResolverService);
    expect(contractsResolverService).toBeTruthy();
  });

  it('should call loadContracts() when navigate to /contracts', () => {
    const contractsResolverService: ContractsResolverService = TestBed.inject(ContractsResolverService);
    const contractsFacadeStub = TestBed.inject(ContractsFacade);
    contractsFacadeStub.loadedContractsStatus$ = of(false);
    const contractsFacadeSpy = spyOn(contractsFacadeStub, 'loadContracts').and.callFake(() => {});

    contractsResolverService.resolve(<any>{}, <any>{});

    expect(contractsFacadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should provide true on load contracts successful', () => {
    const contractsResolverService: ContractsResolverService = TestBed.inject(ContractsResolverService);
    const contractsFacadeStub = TestBed.inject(ContractsFacade);
    let hasLoaded = false;
    contractsResolverService.resolve(<any>{}, <any>{}).subscribe(() => (hasLoaded = true));

    actions$.next(ContractsActions.loadContractsSuccess({ payload: [] }));
    (contractsFacadeStub.loadedContractsStatus$ as BehaviorSubject<boolean>).next(true);

    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on load contracts failure', () => {
    const contractsResolverService: ContractsResolverService = TestBed.inject(ContractsResolverService);
    let hasError = false;
    contractsResolverService.resolve(<any>{}, <any>{}).subscribe(() => {}, () => (hasError = true));

    actions$.next(ContractsActions.loadContractsFailure());

    expect(hasError).toEqual(true);
  });
});
