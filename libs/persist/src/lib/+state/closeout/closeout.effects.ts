import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { CloseoutPartialState } from './closeout.reducer';
import { LoadAllLaborTotals, AllLaborTotalsLoaded, AllLaborTotalsLoadError, CloseoutActionTypes, LoadEquipment, EquipmentLoaded, EquipmentLoadError, LoadGeneralExpenses, GeneralExpensesLoaded, GeneralExpensesLoadError, LoadSubContractors, SubContractorsLoaded, SubContractorsLoadError, LoadFinalPricing, FinalPricingLoaded, FinalPricingLoadError } from './closeout.actions';
import { ToastService } from '@hcworkspace/toast';
import { CloseoutService } from './services/closeout.service';
import { map } from 'rxjs/operators';

@Injectable()
export class CloseoutEffects {

  @Effect()
  loadAllLaborTotals$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadAllLaborTotals, {
    run: (action: LoadAllLaborTotals, state: CloseoutPartialState) => {
      return this.closeoutService.getAllLaborTotals(action.payload).pipe(
        map ( data => {
          return new AllLaborTotalsLoaded(data);
        })
      )
    },
    onError: (action: LoadAllLaborTotals, error) => {
      console.error('Error', error);
      return new AllLaborTotalsLoadError(error);
    }
  });

  @Effect()
  loadEquipment$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadEquipment, {
    run: (action: LoadEquipment, state: CloseoutPartialState) => {
      return this.closeoutService.getEquipment(action.payload).pipe(
        map ( data => {
          return new EquipmentLoaded(data);
        })
      )
    },
    onError: (action: LoadEquipment, error) => {
      console.error('Error', error);
      return new EquipmentLoadError(error);
    }
  });

  @Effect()
  loadGeneralExpenses$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadGeneralExpenses, {
    run: (action: LoadGeneralExpenses, state: CloseoutPartialState) => {
      return this.closeoutService.getGeneralExpenses(action.payload).pipe(
        map ( data => {
          return new GeneralExpensesLoaded(data);
        })
      )
    },
    onError: (action: LoadGeneralExpenses, error) => {
      console.error('Error', error);
      return new GeneralExpensesLoadError(error);
    }
  });

  @Effect()
  loadSubContractors$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadSubContractors, {
    run: (action: LoadSubContractors, state: CloseoutPartialState) => {
      return this.closeoutService.getSubContractors(action.payload).pipe(
        map ( data => {
          return new SubContractorsLoaded(data);
        })
      )
    },
    onError: (action: LoadSubContractors, error) => {
      console.error('Error', error);
      return new SubContractorsLoadError(error);
    }
  });

  @Effect()
  loadFinalPricing$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadFinalPricing, {
    run: (action: LoadFinalPricing, state: CloseoutPartialState) => {
      return this.closeoutService.getFinalPricing(action.payload).pipe(
        map ( data => {
          return new FinalPricingLoaded(data);
        })
      )
    },
    onError: (action: LoadFinalPricing, error) => {
      console.error('Error', error);
      return new FinalPricingLoadError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CloseoutPartialState>,
    private toast: ToastService,
    private closeoutService: CloseoutService) {}
}
