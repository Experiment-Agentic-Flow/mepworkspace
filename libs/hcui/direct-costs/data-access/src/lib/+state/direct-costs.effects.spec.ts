import { TestBed } from '@angular/core/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { DirectCostsEffects } from './direct-costs.effects';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DirectCostsService } from '../services/direct-costs.service';
import { DirectCost } from '../models/direct-cost';
import * as DirectCostsActions from './direct-costs.actions';
import { Status } from '../models/status';
import { Category } from '../models/category';
import { ToastService } from '@hcworkspace/utils-common';
import { TotalCost } from '../models/total-cost';

describe('DirectCostsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: DirectCostsEffects;
  const directCostsService: DirectCostsService = <any>{
    getDirectCosts() {
      return of([]);
    },
    saveDirectCost() {
      return of();
    },
    getTotalCost() {
      return of({});
    }
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), TranslocoTestingModule],
      providers: [
        DirectCostsEffects,
        { provide: DirectCostsService, useFactory: () => directCostsService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(DirectCostsEffects);
  });

  it('should be created', () => {
    const effect = TestBed.inject(DirectCostsEffects);
    expect(effect).toBeTruthy();
  });

  describe('loadDirectCosts$', () => {
    it('should call getDirectCosts() method and dispatch loadDirectCostsSuccess() action when service result is valid', () => {
      const directCosts: DirectCost[] = [
        {
          id: '111',
          status: Status.Approved,
          category: Category.GeneralExpenses,
          description: 'Description of the Direct Cost  1',
          creationDate: new Date('2021-01-25T06:28:18.000Z'),
          approvedDate: new Date('2021-01-25T08:28:18.000Z'),
          quantity: 1,
          cost: 2,
          total: 2,
          contractId: 'contractId1',
        },
        {
          id: '222',
          status: Status.Approved,
          category: Category.GeneralExpenses,
          description: 'Description of the Direct Cost  2',
          creationDate: new Date('2021-01-25T06:28:18.000Z'),
          approvedDate: new Date('2021-01-25T08:28:18.000Z'),
          quantity: 1,
          cost: 2,
          total: 2,
          contractId: 'contractId2',
        },
      ];
      const directCostsService = TestBed.inject(DirectCostsService);
      const serviceSpy = spyOn(directCostsService, 'getDirectCosts').and.returnValue(of(directCosts));

      actions$.next(DirectCostsActions.loadDirectCosts({ contractId: 'contractId' }));
      const effect = TestBed.inject(DirectCostsEffects);

      const emits = [];
      effect.loadDirectCosts$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(DirectCostsActions.loadDirectCostsSuccess({ payload: directCosts }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch loadDirectCostsFailure action when there is an error thrown by directCostsService.getDirectCosts()', () => {
      actions$.next(DirectCostsActions.loadDirectCosts({ contractId: 'contractId' }));
      const directCostsService = TestBed.inject(DirectCostsService);

      const errorMessage = { message: 'Server error' };
      spyOn(directCostsService, 'getDirectCosts').and.returnValue(throwError(errorMessage));

      const effect = TestBed.inject(DirectCostsEffects);

      effect.loadDirectCosts$.subscribe((result) => {
        expect(result).toEqual(DirectCostsActions.loadDirectCostsFailure());
      });
    });

    it('should show a red toaster to notify the user that load has failed when the service returns an error', () => {
      const effect = TestBed.inject(DirectCostsEffects);
      const error = 'Network communication error';

      const directCostsService = TestBed.inject(DirectCostsService);
      const errorMessage = { message: 'Server error' };
      spyOn(directCostsService, 'getDirectCosts').and.returnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      actions$.next(DirectCostsActions.loadDirectCosts({ contractId: 'contractId' }));
      effect.loadDirectCosts$.subscribe((result) => {
        expect(result).toEqual(DirectCostsActions.loadDirectCostsFailure());
      });
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveDirectCost$', () => {
    it('should call saveDirectCost() method and dispatch saveDirectCostSuccess() action when service result is valid', () => {
      const directCost: DirectCost = {
        id: '111',
        status: Status.Approved,
        category: Category.GeneralExpenses,
        description: 'Description of the Direct Cost  1',
        creationDate: new Date('2021-01-25T06:28:18.000Z'),
        approvedDate: new Date('2021-01-25T08:28:18.000Z'),
        quantity: 1,
        cost: 2,
        total: 2,
        contractId: 'contractId1',
      };

      const directCostsService = TestBed.inject(DirectCostsService);
      const serviceSpy = spyOn(directCostsService, 'saveDirectCost').and.returnValue(of(directCost));

      actions$.next(DirectCostsActions.saveDirectCost({ directCost: directCost }));
      const effect = TestBed.inject(DirectCostsEffects);

      const emits = [];
      effect.saveDirectCost$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(DirectCostsActions.saveDirectCostSuccess({ payload: directCost }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch saveDirectCostsFailure action when there is an error thrown by directCostsService.saveDirectCost()', () => {
      const directCost: DirectCost = {
        id: '111',
        status: Status.Approved,
        category: Category.GeneralExpenses,
        description: 'Description of the Direct Cost  1',
        creationDate: new Date('2021-01-25T06:28:18.000Z'),
        approvedDate: new Date('2021-01-25T08:28:18.000Z'),
        quantity: 1,
        cost: 2,
        total: 2,
        contractId: 'contractId1',
      };

      actions$.next(DirectCostsActions.saveDirectCost({ directCost: directCost }));
      const directCostsService = TestBed.inject(DirectCostsService);

      const errorMessage = { message: 'Server error' };
      spyOn(directCostsService, 'saveDirectCost').and.returnValue(throwError(errorMessage));

      const effect = TestBed.inject(DirectCostsEffects);

      effect.saveDirectCost$.subscribe((result) => {
        expect(result).toEqual(DirectCostsActions.saveDirectCostFailure());
      });
    });

    it('should show a red toaster to notify the user that save has failed when the service returns an error', () => {
      const directCost: DirectCost = {
        id: '111',
        status: Status.Approved,
        category: Category.GeneralExpenses,
        description: 'Description of the Direct Cost  1',
        creationDate: new Date('2021-01-25T06:28:18.000Z'),
        approvedDate: new Date('2021-01-25T08:28:18.000Z'),
        quantity: 1,
        cost: 2,
        total: 2,
        contractId: 'contractId1',
      };
      const effect = TestBed.inject(DirectCostsEffects);

      const directCostsService = TestBed.inject(DirectCostsService);
      const errorMessage = { message: 'Server error' };
      spyOn(directCostsService, 'saveDirectCost').and.returnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      actions$.next(DirectCostsActions.saveDirectCost({ directCost: directCost }));
      effect.saveDirectCost$.subscribe((result) => {
        expect(result).toEqual(DirectCostsActions.saveDirectCostFailure());
      });
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('calculateTotalCost$', () => {
    it('should call calculateTotalCost() method and dispatch calculateTotalCostSuccess() action when service result is valid', () => {
      const totalCost: TotalCost = {
        total: 10,
      };

      const directCostsService = TestBed.inject(DirectCostsService);
      const serviceSpy = spyOn(directCostsService, 'getTotalCost').and.returnValue(of(totalCost));

      actions$.next(DirectCostsActions.calculateTotalCost({ quantity: 2, cost: 5 }));
      const effect = TestBed.inject(DirectCostsEffects);

      const emits = [];
      effect.calculateTotalCost$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(DirectCostsActions.calculateTotalCostSuccess({ payload: totalCost }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch resetTotalCost action when there is an error thrown by directCostsService.getTotalCost()', () => {
      actions$.next(DirectCostsActions.calculateTotalCost({ quantity: 2, cost: 5 }));
      const directCostsService = TestBed.inject(DirectCostsService);

      const errorMessage = { message: 'Server error' };
      spyOn(directCostsService, 'getTotalCost').and.returnValue(throwError(errorMessage));

      const effect = TestBed.inject(DirectCostsEffects);

      effect.calculateTotalCost$.subscribe((result) => {
        expect(result).toEqual(DirectCostsActions.resetTotalCost());
      });
    });
  });
});
