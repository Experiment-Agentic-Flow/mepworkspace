import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { ESTIMATE_FEATURE_KEY } from '../estimates/estimates/estimates.reducer';
import { CloseoutPartialState, CLOSEOUT_FEATURE_KEY, LaborSection, PricedItemCopy } from './closeout.reducer';
import {
  LoadLabor, LaborLoaded, LaborLoadError, CloseoutActionTypes, LoadEquipment, EquipmentLoaded, EquipmentLoadError,
  LoadGeneralExpense, GeneralExpenseLoaded, GeneralExpenseLoadError, LoadSub, SubLoaded, SubLoadError,
  LoadFinalPricing, FinalPricingLoaded, FinalPricingLoadError, CreateEquipmentPayloadModel, CreateEquipmentPayloadModelSaveError,
  CreateEquipmentPayloadModelSaved, CreateGeneralExpensePayloadModel, CreateGeneralExpensePayloadModelSaved, CreateGeneralExpensePayloadModelSaveError,
  CloseoutDataInitialized, CloseoutDataInitializedError, CreateLaborPayloadModel, CreateLaborPayloadModelSaved, CreateSubPayloadModel, CreateSubPayloadModelSaveError, CreateSubPayloadModelSaved,
  UpdateSubPayloadModel, UpdateQuoteSubPayloadModel as UpdateQuoteSubPayloadModel, UpdateMaterialPricingModel, CreateFinalPricingPayloadModelSaved, CreateFinalPricingPayloadModelSaveError,
  UpdateLaborPricingModel, UpdateRentalEquipmentPricingModel, UpdateGeneralExpensePricingModel, UpdateSubContractorsPricingModel, UpdateSystemsBreakdownsModel, CreateBreakdownPayloadModelSaveError,
  CreateBreakdownPayloadModelSaved, LoadBreakdown, BreakdownLoaded, UpdateDrawingsBreakdownsModel, UpdateGlobalFactorsModel, StartLabor, LaborStarted, LaborStartedError, CreateBreakdownPayloadModel, CreateFinalPricingPayloadModel
} from './closeout.actions';
import { CloseoutService } from './services/closeout.service';
import { map, mergeMap } from 'rxjs/operators';
import { EstimatesActionTypes, EstimateCreated, EstimateDuplicated } from '../estimates/estimates/estimates.actions';

 
@Injectable()
export class CloseoutEffects {

  //BEGIN LABOR
  //creates labor, expense and equipment templated/default data for enduser guide in form of sample data they can use
  @Effect()
  initializeCloseoutData = this.dataPersistence.fetch(EstimatesActionTypes.EstimateCreated, {
    run: (action: EstimateCreated, state: any) => {
      return this.closeoutService.initCloseData(state.estimates.selectedId).pipe(
        map(data => {
          return new CloseoutDataInitialized();
        })
      )
    },
    onError: (action: EstimateCreated, error) => {
      console.error('Error', error);
      return new CloseoutDataInitializedError(error);
    }
  });

  @Effect()
  cloneCloseoutData = this.dataPersistence.fetch(EstimatesActionTypes.EstimateDuplicated, {
    run: (action: EstimateDuplicated, state: any) => {
      if (action.payload.closeout) {
        return this.closeoutService.duplicateCloseoutData(action.payload.originalId, action.duplicateEstimate.id).pipe(
          map(data => {
            return new CloseoutDataInitialized();
          })
        )

      }
      else {
        return this.closeoutService.initCloseData(action.duplicateEstimate.id).pipe(
          map(data => {
            return new CloseoutDataInitialized();
          })
        )
      }
    },
    onError: (action: EstimateDuplicated, error) => {
      console.error('Error', error);
      return new CloseoutDataInitializedError(error);
    }
  });


  //this handles the button text of Start or Review on the libs>closeout>labor>labor.component
  @Effect()
  loadLabor$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadLabor, {
    run: (action: LoadLabor, state: any) => {
      const stateEstimate = { ...state[ESTIMATE_FEATURE_KEY] };
      return this.closeoutService.getLabor(stateEstimate.selectedId).pipe(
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
      const stateEstimates = { ...state[ESTIMATE_FEATURE_KEY] };
      action.payload.estimateId = stateEstimates.selectedId;
      return this.closeoutService.saveLabor(action.payload).pipe(
        mergeMap(data =>
          [
            new CreateLaborPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: CreateLaborPayloadModel, error) => {
      console.error('Error', error);
      return new CreateEquipmentPayloadModelSaveError(error);
    }
  });

  @Effect() startReview$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.StartLabor, {
    run: (action: StartLabor, state: any) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].labor };
      const stateEstimates = { ...state[ESTIMATE_FEATURE_KEY] };
      payload.estimateId = stateEstimates.selectedId;
      switch (action.payload) {
        case LaborSection.Direct: {
          payload.directStarted = true;
          break;
        }
        case LaborSection.Breakdown: {
          payload.breakdownStarted = true;
          break;
        }
        case LaborSection.Indirect: {
          payload.indirectStarted = true;
          break;
        }
      }
      return this.closeoutService.saveLabor(payload).pipe(
        map(() => {
          return new LaborStarted(action.payload);
        })
      )
    },
    onError: (action: StartLabor, error) => {
      console.error('Error', error);
      return new LaborStartedError(error);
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
      const stateEstimates = { ...state[ESTIMATE_FEATURE_KEY] };
      action.payload.estimateId = stateEstimates.selectedId;
      return this.closeoutService.saveEquipment(action.payload).pipe(
        mergeMap(data =>
          [
            new CreateEquipmentPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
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
      const stateEstimates = { ...state[ESTIMATE_FEATURE_KEY] };
      action.payload.estimateId = stateEstimates.selectedId;
      return this.closeoutService.saveGeneralExpense(action.payload).pipe(
        mergeMap(data =>
          [
            new CreateGeneralExpensePayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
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
      const stateEstimate = { ...state[ESTIMATE_FEATURE_KEY] };
      return this.closeoutService.getSub(stateEstimate.selectedId).pipe(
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
      const stateEstimates = { ...state[ESTIMATE_FEATURE_KEY] };
      action.payload.estimateId = stateEstimates.selectedId;
      return this.closeoutService.saveSub(action.payload).pipe(
        mergeMap(data =>
          [
            new CreateSubPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: CreateSubPayloadModel, error) => {
      console.error('Error', error);
      return new CreateSubPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateSub$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateSubPayloadModel, {
    run: (action: UpdateSubPayloadModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].sub };
    
      const idx = payload.groups.findIndex(x => x.id === action.payload.id);
      if (idx !== -1) {
        payload.groups[idx] = action.payload;
      }
      else {
        payload.groups.push(action.payload);
      }
      return this.closeoutService.saveSub(payload).pipe(
        mergeMap(data =>
          [
            new CreateSubPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: UpdateSubPayloadModel, error) => {
      console.error('Error', error);
      return new CreateSubPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateQuote$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateQuoteSubPayloadModel, {
    run: (action: UpdateQuoteSubPayloadModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].sub };
      for (let i = 0; i < payload.groups.length; i++) {
        const idx = payload.groups[i].subContractors.findIndex(x => x.id === action.payload.id);
        if (idx !== -1) {
          payload.groups[i].subContractors[idx] = action.payload;
          break;
        }
      }
      return this.closeoutService.saveSub(payload).pipe(
        mergeMap(data =>
          [
            new CreateSubPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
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

  //BEGIN FINAL PRICING
  @Effect()
  loadFinalPricing$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadFinalPricing, {
    run: (action: LoadFinalPricing, state: any) => {
      let pricedItems: PricedItemCopy[] = null;
      //devenote: there will be no summary state until user visits the summary page
      //the api handles a null subTotalMaterialCost
      if(state.summary.summary){
        pricedItems = state.summary.summary.pricedItems;
      }
      const subTotalMaterialCost = pricedItems ? pricedItems.reduce((current, item) => current + this.calculateTotalPrice(item.quantity, item.netPrice), 0): null;
       
      return this.closeoutService.getFinalPricing(state.estimates.selectedId, subTotalMaterialCost).pipe(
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
  updateFinalPricing$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateFinalPricingPayloadModel, {
    run: (action: CreateFinalPricingPayloadModel, state: CloseoutPartialState) => {
      //let payload = {...state[CLOSEOUT_FEATURE_KEY].finalPricing};
      const payload = action.payload;
      return this.closeoutService.saveFinalPricing(payload).pipe(
        mergeMap(data =>
          [
            new CreateFinalPricingPayloadModelSaved(data),
          ]
        ));
    },
    onError: (action: CreateFinalPricingPayloadModel, error) => {
      console.error('Error', error);
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateMaterialFinalPricing$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateMaterialPricingModel, {
    run: (action: UpdateMaterialPricingModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.materialPricing = action.payload;

      return this.closeoutService.saveFinalPricing(payload).pipe(
        map(data => {
          return new CreateFinalPricingPayloadModelSaved(data);
        })
      )
    },
    onError: (action: UpdateMaterialPricingModel, error) => {
      console.error('Error', error);
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateLaborFinalPricing$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateLaborPricingModel, {
    run: (action: UpdateLaborPricingModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.laborPricing = action.payload;

      return this.closeoutService.saveFinalPricing(payload).pipe(
        map(data => {
          return new CreateFinalPricingPayloadModelSaved(data);
        })
      )
    },
    onError: (action: UpdateLaborPricingModel, error) => {
      console.error('Error', error);
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateRentalEquipmentFinalPricing$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateRentalEquipmentPricingModel, {
    run: (action: UpdateRentalEquipmentPricingModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.rentalEquipmentPricing = action.payload;

      return this.closeoutService.saveFinalPricing(payload).pipe(
        map(data => {
          return new CreateFinalPricingPayloadModelSaved(data);
        })
      )

    },
    onError: (action: UpdateRentalEquipmentPricingModel, error) => {
      console.error('Error', error);
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });


  @Effect()
  updateGeneralExpenseFinalPricing$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateGeneralExpensePricingModel, {
    run: (action: UpdateGeneralExpensePricingModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.generalExpensePricing = action.payload;


      return this.closeoutService.saveFinalPricing(payload).pipe(
        map(data => {
          return new CreateFinalPricingPayloadModelSaved(data);
        })
      )
    },
    onError: (action: UpdateGeneralExpensePricingModel, error) => {
      console.error('Error', error);
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateSubContractorsFinalPricing$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateSubContractorsPricingModel, {
    run: (action: UpdateSubContractorsPricingModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.subContractorsPricing = action.payload;

      return this.closeoutService.saveFinalPricing(payload).pipe(
        map(data => {
          return new CreateFinalPricingPayloadModelSaved(data);
        })
      )
    },
    onError: (action: UpdateSubContractorsPricingModel, error) => {
      console.error('Error', error);
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });
  //END FINAL PRICING

  //BEGIN BREAKDOWN FACTORING

  @Effect()
  loadBreakdownFactoring$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadBreakdown, {
    run: (action: LoadBreakdown, state: any) => {
      return this.closeoutService.getBreakdown(state.estimates.selectedId).pipe(
        // return this.closeoutService.getBreakdown('123').pipe(
        map(data => {
          return new BreakdownLoaded(data);
        })
      )
    },
    onError: (action: LoadBreakdown, error) => {
      console.error('Error', error);
      return new FinalPricingLoadError(error);
    }
  });


  @Effect()
  updateBreakdowns$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateBreakdownPayloadModel, {
    run: (action: CreateBreakdownPayloadModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.selectedBreakdown = action.payload.selectedBreakdown;
      return this.closeoutService.saveBreakdown(payload).pipe(
        mergeMap(data =>
          [
            new CreateBreakdownPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));

    },
    onError: (action: CreateBreakdownPayloadModel, error) => {
      console.error('Error', error);
      return new CreateBreakdownPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateGlobalFactorBreakdowns$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateGlobalFactorsModel, {
    run: (action: UpdateGlobalFactorsModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.globalFactors = action.payload;
     
      return this.closeoutService.saveBreakdown(payload).pipe(
        mergeMap(data =>
          [
            new CreateBreakdownPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: UpdateGlobalFactorsModel, error) => {
      console.error('Error', error);
      return new CreateBreakdownPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateSystemBreakdowns$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateSystemsBreakdownsModel, {
    run: (action: UpdateSystemsBreakdownsModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.systemBreakdowns = action.payload;

      return this.closeoutService.saveBreakdown(payload).pipe(
        mergeMap(data =>
          [
            new CreateBreakdownPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: UpdateSystemsBreakdownsModel, error) => {
      console.error('Error', error);
      return new CreateBreakdownPayloadModelSaveError(error);
    }
  });


  @Effect()
  updateDrawingBreakdowns$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateDrawingsBreakdownsModel, {
    run: (action: UpdateDrawingsBreakdownsModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.drawingBreakdowns = action.payload;
    
      return this.closeoutService.saveBreakdown(payload).pipe(
        mergeMap(data =>
          [
            new CreateBreakdownPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: UpdateDrawingsBreakdownsModel, error) => {
      console.error('Error', error);
      return new CreateBreakdownPayloadModelSaveError(error);
    }
  });

  //END BREAKDOWN FACTORING

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CloseoutPartialState>,
    private closeoutService: CloseoutService) { }

    calculateTotalPrice(quantity, netPrice) {
      return quantity * this.round(netPrice, 2);
    }
  
    round(number, precision) {
      return Math.ceil(number * Math.pow(10, precision)) / Math.pow(10, precision)
    }
}
