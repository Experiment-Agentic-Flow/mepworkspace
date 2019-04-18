import { ContractPayloadModel } from './models/subContractors';
import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { CloseoutPartialState, CLOSEOUT_FEATURE_KEY } from './closeout.reducer';
import { LoadLabor, LaborLoaded, LaborLoadError, CloseoutActionTypes, LoadEquipment, EquipmentLoaded, EquipmentLoadError, 
  LoadGeneralExpense, GeneralExpenseLoaded, GeneralExpenseLoadError, LoadSub, SubLoaded, SubLoadError, 
  LoadFinalPricing, FinalPricingLoaded, FinalPricingLoadError, CreateEquipmentPayloadModel, CreateEquipmentPayloadModelSaveError, 
  CreateEquipmentPayloadModelSaved, CreateGeneralExpensePayloadModel, CreateGeneralExpensePayloadModelSaved, CreateGeneralExpensePayloadModelSaveError, 
  CloseoutDataInitialized, CloseoutDataInitializedError, CreateLaborPayloadModel, CreateLaborPayloadModelSaved, CreateSubPayloadModel, CreateSubPayloadModelSaveError, CreateSubPayloadModelSaved, UpdateSubPayloadModel, UpdateQuoteSubPayloadModel as UpdateQuoteSubPayloadModel } from './closeout.actions';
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

  //BEGIN SUBCONTRACTORS
   @Effect()
   loadSub$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadSub, {
     run: (action: LoadSub, state: any) => {
       return this.closeoutService.getSub(state.estimates.selectedId).pipe(
         map(data => {
           return new SubLoaded(data);
         })
       )
     },
     onError: (action: LoadLabor, error) => {
       console.error('Error', error);
       return new SubLoadError(error);
     }
   });
 
   @Effect()
   saveSub$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateSubPayloadModel, {
     run: (action: CreateSubPayloadModel, state: any) => {
       action.payload.estimateId = state.estimates.selectedId;
       return this.closeoutService.saveSub(action.payload).pipe(
         map(data => {
           return new CreateSubPayloadModelSaved(data);
         })
       )
     },
     onError: (action: CreateSubPayloadModel, error) => {
       console.error('Error', error);
       return new CreateSubPayloadModelSaveError(error);
     }
   });

   @Effect()
   updateSub$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateSubPayloadModel, {
     run: (action: UpdateSubPayloadModel, state: CloseoutPartialState) => {
       const payload = state[CLOSEOUT_FEATURE_KEY].sub;
       const idx = payload.groups.findIndex(x => x.id === action.payload.id);
       if(idx !== -1){ 
       payload.groups[idx] = action.payload;
       }
       else{
        payload.groups.push(action.payload);
       }

       return this.closeoutService.saveSub(payload).pipe(
         map(data => {
           return new CreateSubPayloadModelSaved(data);
         })
       )
     },
     onError: (action: UpdateSubPayloadModel, error) => {
       console.error('Error', error);
       return new CreateSubPayloadModelSaveError(error);
     }
   });

   @Effect()
   updateQuote$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateQuoteSubPayloadModel, {
     run: (action: UpdateQuoteSubPayloadModel, state: CloseoutPartialState) => {
       const payload = state[CLOSEOUT_FEATURE_KEY].sub;
      
      for (let i = 0; i < payload.groups.length; i++) {
        const idx = payload.groups[i].subContractors.findIndex(x => x.id === action.payload.id);

        if (idx !== -1){
          payload.groups[i].subContractors[idx] = action.payload;
          break;
        }
        else{
          payload.groups[i].subContractors.push(action.payload)
        }
      }

       return this.closeoutService.saveSub(payload).pipe(
         map(data => {
           return new CreateSubPayloadModelSaved(data);
         })
       )
     },
     onError: (action: UpdateQuoteSubPayloadModel, error) => {
       console.error('Error', error);
       return new CreateSubPayloadModelSaveError(error);
     }
   });


   //END SUBCONTRACTORS
  // @Effect()
  // loadSubContractors$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadSubContractors, {
  //   run: (action: LoadSubContractors, state: CloseoutPartialState) => {
  //     return this.closeoutService.getSubContractors(action.payload).pipe(
  //       map(data => {
  //         return new SubContractorsLoaded(data);
  //       })
  //     )
  //   },
  //   onError: (action: LoadSubContractors, error) => {
  //     console.error('Error', error);
  //     return new SubContractorsLoadError(error);
  //   }
  // });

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
  initializeCloseoutData = this.dataPersistence.fetch(EstimatesActionTypes.EstimateCreated, {
    run: (action: EstimateCreated, state: CloseoutPartialState) => {
      return this.closeoutService.initCloseData(action.payload.id).pipe(
        map ( data => {
          return new CloseoutDataInitialized();
        })
      )
    },
    onError: (action: EstimateCreated, error) => {
      console.error('Error', error);
      return new CloseoutDataInitializedError(error);
    }

  });

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CloseoutPartialState>,
    private closeoutService: CloseoutService) {}
}
