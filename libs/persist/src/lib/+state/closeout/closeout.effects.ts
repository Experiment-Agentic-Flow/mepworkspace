import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { CloseoutPartialState } from './closeout.reducer';
import { LoadLabor, LaborLoaded, LaborLoadError, CloseoutActionTypes, LoadEquipment, EquipmentLoaded, EquipmentLoadError, 
  LoadGeneralExpense, GeneralExpenseLoaded, GeneralExpenseLoadError, LoadSubContractors, SubContractorsLoaded, SubContractorsLoadError, 
  LoadFinalPricing, FinalPricingLoaded, FinalPricingLoadError, CreateEquipmentPayloadModel, CreateEquipmentPayloadModelSaveError, 
  CreateEquipmentPayloadModelSaved, CreateGeneralExpensePayloadModel, CreateGeneralExpensePayloadModelSaved, CreateGeneralExpensePayloadModelSaveError, 
  CloseoutDataInitialized, CloseoutDataInitializedError, InitCloseoutData, CreateLaborPayloadModel, CreateLaborPayloadModelSaved } from './closeout.actions';
import { ToastService } from '@hcworkspace/toast';
import { CloseoutService } from './services/closeout.service';
import { map } from 'rxjs/operators';
import { EstimatesActionTypes, EstimateCreated } from '../estimates/estimates/estimates.actions';

@Injectable()
export class CloseoutEffects {
  //BEGIN LABOR
  @Effect()
  loadLabor$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadLabor, {
    run: (action: LoadLabor, state: any) => {
      return this.closeoutService.getLabor(state.estimates.selectedId).pipe(
        map(data => {
          return new LaborLoaded(data);
        })
      )
    },
    onError: (action: LoadLabor, error) => {
      console.error('Error', error);
      return new LaborLoadError(error);
    }
  });

  @Effect()
  saveLabor$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateLaborPayloadModel, {
    run: (action: CreateLaborPayloadModel, state: any) => {
      action.payload.estimateId = state.estimates.selectedId;
      return this.closeoutService.saveLabor(action.payload).pipe(
        map(data => {
          return new CreateLaborPayloadModelSaved(data);
        })
      )
    },
    onError: (action: CreateLaborPayloadModel, error) => {
      console.error('Error', error);
      return new CreateEquipmentPayloadModelSaveError(error);
    }
  });
  //END LABOR

  //BEGIN EQUIPMENT
  @Effect()
  loadEquipment$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadEquipment, {
    run: (action: LoadEquipment, state: any) => {
      return this.closeoutService.getEquipment(state.estimates.selectedId).pipe(
        map(data => {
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
  saveEquipment$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateEquipmentPayloadModel, {
    run: (action: CreateEquipmentPayloadModel, state: any) => {
      action.payload.estimateId = state.estimates.selectedId;
     
      return this.closeoutService.saveEquipment(action.payload).pipe(
        map(data => {
          return new CreateEquipmentPayloadModelSaved(data);
        })
      )
    },
    onError: (action: CreateEquipmentPayloadModel, error) => {
      console.error('Error', error);
      return new CreateEquipmentPayloadModelSaveError(error);
    }
  });
  //BEGIN EQUIPMENT

  //BEGIN GENERAL EXPENSE
  @Effect()
  loadGeneralExpenses$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadGeneralExpense, {
    run: (action: LoadGeneralExpense, state: any) => {
      return this.closeoutService.getGeneralExpense(state.estimates.selectedId).pipe(
        map(data => {
          return new GeneralExpenseLoaded(data);
        })
      )
    },
    onError: (action: LoadGeneralExpense, error) => {
      console.error('Error', error);
      return new GeneralExpenseLoadError(error);
    }
  });


  @Effect()
  saveGeneralExpense$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateGeneralExpensePayloadModel, {
    run: (action: CreateGeneralExpensePayloadModel, state: any) => {
      action.payload.estimateId = state.estimates.selectedId;
      action.payload.generalExpenseList.forEach(x => x.estimateId = state.estimates.selectedId);
      return this.closeoutService.saveGeneralExpense(action.payload).pipe(
        map(data => {
          return new CreateGeneralExpensePayloadModelSaved(data);
        })
      )
    },
    onError: (action: CreateGeneralExpensePayloadModel, error) => {
      console.error('Error', error);
      return new CreateGeneralExpensePayloadModelSaveError(error);
    }
  });
  //END GENERAL EXPENSE
  @Effect()
  loadSubContractors$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadSubContractors, {
    run: (action: LoadSubContractors, state: CloseoutPartialState) => {
      return this.closeoutService.getSubContractors(action.payload).pipe(
        map(data => {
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
        map(data => {
          return new FinalPricingLoaded(data);
        })
      )
    },
    onError: (action: LoadFinalPricing, error) => {
      console.error('Error', error);
      return new FinalPricingLoadError(error);
    }
  });

  @Effect()
  initializeCloseoutData = this.dataPersistence.fetch(CloseoutActionTypes.InitCloseoutData, {
    run: (action: InitCloseoutData, state: CloseoutPartialState) => {
      return this.closeoutService.initCloseData(action.payload).pipe(
        map(data => {
          return new CloseoutDataInitialized();
        })
      )
    },
    onError: (action: InitCloseoutData, error) => {
      console.error('Error', error);
      return new CloseoutDataInitializedError(error);
    }

  });

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CloseoutPartialState>,
    private toast: ToastService,
    private closeoutService: CloseoutService) { }
}
