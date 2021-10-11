import { Injectable } from '@angular/core';
import { Actions, createEffect, Effect, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { CloseoutPartialState, CLOSEOUT_FEATURE_KEY, LaborSection } from './closeout.reducer';
import {
  LoadLabor,
  LaborLoaded,
  LaborLoadError,
  CloseoutActionTypes,
  LoadEquipment,
  EquipmentLoaded,
  EquipmentLoadError,
  LoadGeneralExpense,
  GeneralExpenseLoaded,
  GeneralExpenseLoadError,
  LoadSub,
  SubLoaded,
  SubLoadError,
  LoadFinalPricing,
  FinalPricingLoaded,
  FinalPricingLoadError,
  CreateEquipmentPayloadModel,
  CreateEquipmentPayloadModelSaveError,
  CreateEquipmentPayloadModelSaved,
  CreateGeneralExpensePayloadModel,
  CreateGeneralExpensePayloadModelSaved,
  CreateGeneralExpensePayloadModelSaveError,
  CreateLaborPayloadModel,
  CreateLaborPayloadModelSaved,
  CreateSubPayloadModel,
  CreateSubPayloadModelSaveError,
  CreateSubPayloadModelSaved,
  UpdateSubPayloadModel,
  UpdateQuoteSubPayloadModel,
  UpdateMaterialPricingModel,
  CreateFinalPricingPayloadModelSaved,
  CreateFinalPricingPayloadModelSaveError,
  UpdateLaborPricingModel,
  UpdateRentalEquipmentPricingModel,
  UpdateGeneralExpensePricingModel,
  UpdateSubContractorsPricingModel,
  UpdateSystemsBreakdownsModel,
  CreateBreakdownPayloadModelSaveError,
  CreateBreakdownPayloadModelSaved,
  LoadBreakdown,
  BreakdownLoaded,
  UpdateDrawingsBreakdownsModel,
  UpdateGlobalFactorsModel,
  StartLabor,
  LaborStarted,
  LaborStartedError,
  CreateBreakdownPayloadModel,
  CreateFinalPricingPayloadModel,
  RentalEquipmentUpdated,
  GeneralExpenseUpdated,
  SubContractorUpdated,
  MaterialPricingUpdated,
  LaborPricingUpdated,
  UpdateTotals,
  FinalPricingTotalsUpdated,
  TotalLaborLoaded,
  LoadTotalLabor,
  UpdateWbsBreakdownsModel,
  LoadTotalLaborUsingLineItemData,
  LoadTotalLaborFromLineItem,
  LoadTotalLaborFromLineItemSuccess,
  LoadTotalPriceFromLineItem,
  LoadTotalPriceFromLineItemSuccess,
  LoadLaborDetailFromLineItem,
  LoadLaborDetailFromLineItemSuccess,
  LoadLineItemError,
  LoadFinalPricingUsingLineItemData,
  LoadBreakdownUsingLineItemData,
  CreateBreakdownPayloadModelUsingLineItemData,
  UpdateGlobalFactorsModelUsingLineItemData,
  UpdateSystemsBreakdownsModelUsingLineItemData,
  UpdateDrawingsBreakdownsModelUsingLineItemData,
  UpdateWbsBreakdownsModelUsingLineItemData,
  CreateLineItemPayload,
  CreateLineItemPayloadError,
  CreateEquipmentPayloadModelUsingLineItemData,
  CreateEquipmentPayloadModelUsingLineItemDataSaved,
  CreateEquipmentPayloadModelUsingLineItemDataSaveError,
  CreateGeneralExpensePayloadModelUsingLineItemData,
  CreateGeneralExpensePayloadModelUsingLineItemDataSaved,
  CreateGeneralExpensePayloadModelUsingLineItemDataSaveError,
  CreateSubPayloadModelUsingLineItemDataSaved,
  UpdateSubPayloadModelUsingLineItemData,
  CreateSubPayloadModelUsingLineItemDataSaveError,
  UpdateQuoteSubPayloadModelUsingLineItemData,
  CreateLaborPayloadModelUsingLineItemData,
  CreateLaborPayloadModelUsingLineItemDataSaved,
  CreateLaborPayloadModelUsingLineItemDataSaveError,
  UpdateMaterialPricingModelUsingLineItemData,
  MaterialPricingUpdatedUsingLineItemData,
  CreateFinalPricingPayloadModelUsingLineItemDataSaveError,
  UpdateLaborPricingModelUsingLineItemData,
  LaborPricingUpdatedUsingLineItemData,
  UpdateRentalEquipmentPricingModelUsingLineItemData,
  RentalEquipmentUpdatedUsingLineItemData,
  UpdateGeneralExpensePricingModelUsingLineItemData,
  GeneralExpenseUpdatedUsingLineItemData,
  UpdateSubContractorsPricingModelUsingLineItemData,
  SubContractorUpdatedUsingLineItemData,
  FinalPricingTotalsUpdatedUsingLineItemData,
  UpdateTotalsUsingLineItemData,
  BreakdownLoadedUsingLineItemData,
  FinalPricingLoadUsingLineItemDataError,
  CreateBreakdownPayloadModelUsingLineItemDataSaved,
  CreateBreakdownPayloadModelUsingLineItemDataSaveError,
} from './closeout.actions';
import { CloseoutService } from '../services/closeout.service';
import { map, concatMap, catchError } from 'rxjs/operators';
import { ESTIMATE_FEATURE_KEY } from '@hcworkspace/hcui/estimates/data-access';
import { HttpErrorResponse } from '@angular/common/http';
import { CloseoutFacade } from './closeout.facade';
import { of } from 'rxjs';
import { BreakdownsPayload } from '../models';

@Injectable()
export class CloseoutEffects {
  constructor(
    private actions$: Actions,
    private closeoutFacade: CloseoutFacade,
    private dataPersistence: DataPersistence<CloseoutPartialState>,
    private closeoutService: CloseoutService
  ) { }
  // This handles the button text of Start or Review on the libs>closeout>labor>labor.component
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
      this.apiErrorRaise(error, 'LoadLabor');
      return new LaborLoadError(error);
    }
  });

  @Effect()
  loadTotalLabor$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadTotalLabor, {
    run: (action: LoadTotalLabor, state: any) => {
      const stateEstimate = { ...state[ESTIMATE_FEATURE_KEY] };
      return this.closeoutService.getTotalLabor(stateEstimate.selectedId).pipe(
        map(data => {
          return new TotalLaborLoaded(data);
        })
      )
    },
    onError: (action: LoadTotalLabor, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'LoadLabor');
      return new LaborLoadError(error);
    }
  });

  @Effect()
  loadTotalLaborUsingLineItemData$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadTotalLaborUsingLineItemData, {
    run: (action: LoadTotalLaborUsingLineItemData, state: any) => {
      const stateEstimate = { ...state[ESTIMATE_FEATURE_KEY] };
      return this.closeoutService.getTotalLaborUsingLineItemData(stateEstimate.selectedId, action.payload).pipe(
        map(data => {
          return new TotalLaborLoaded(data);
        })
      )
    },
    onError: (action: LoadTotalLaborUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'LoadLabor');
      return new LaborLoadError(error);
    }
  });


  @Effect()
  saveLabor$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateLaborPayloadModel, {
    run: (action: CreateLaborPayloadModel, state: any) => {
      const stateEstimates = { ...state[ESTIMATE_FEATURE_KEY] };
      action.payload.estimateId = stateEstimates.selectedId;
      return this.closeoutService.saveLabor(action.payload).pipe(
        concatMap(data =>
          [
            new CreateLaborPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: CreateLaborPayloadModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'CreateLaborPayloadModel');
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
      this.apiErrorRaise(error, 'StartLabor');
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
      this.apiErrorRaise(error, 'LoadEquipment');
      return new EquipmentLoadError(error);
    }
  });

  @Effect()
  saveEquipment$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateEquipmentPayloadModel, {
    run: (action: CreateEquipmentPayloadModel, state: any) => {
      const stateEstimates = { ...state[ESTIMATE_FEATURE_KEY] };
      action.payload.estimateId = stateEstimates.selectedId;
      return this.closeoutService.saveEquipment(action.payload).pipe(
        concatMap(data =>
          [
            new CreateEquipmentPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: CreateEquipmentPayloadModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'CreateEquipmentPayloadModel');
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
      this.apiErrorRaise(error, 'LoadGeneralExpense');
      return new GeneralExpenseLoadError(error);
    }
  });

  @Effect()
  saveGeneralExpense$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateGeneralExpensePayloadModel, {
    run: (action: CreateGeneralExpensePayloadModel, state: any) => {
      const stateEstimates = { ...state[ESTIMATE_FEATURE_KEY] };
      action.payload.estimateId = stateEstimates.selectedId;
      return this.closeoutService.saveGeneralExpense(action.payload).pipe(
        concatMap(data =>
          [
            new CreateGeneralExpensePayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: CreateGeneralExpensePayloadModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'CreateGeneralExpensePayloadModel');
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
    onError: (action: LoadSub, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'LoadSub');
      return new SubLoadError(error);
    }
  });

  @Effect()
  saveSub$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateSubPayloadModel, {
    run: (action: CreateSubPayloadModel, state: any) => {
      const stateEstimates = { ...state[ESTIMATE_FEATURE_KEY] };
      action.payload.estimateId = stateEstimates.selectedId;
      return this.closeoutService.saveSub(action.payload).pipe(
        concatMap(data =>
          [
            new CreateSubPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: CreateSubPayloadModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'CreateSubPayloadModel');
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
        concatMap(data =>
          [
            new CreateSubPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: UpdateSubPayloadModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateSubPayloadModel');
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
        concatMap(data =>
          [
            new CreateSubPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: UpdateQuoteSubPayloadModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateQuoteSubPayloadModel');
      return new CreateSubPayloadModelSaveError(error);
    }
  });
  //END SUBCONTRACTORS

  //BEGIN FINAL PRICING
  @Effect()
  loadFinalPricing$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadFinalPricing, {
    run: (action: LoadFinalPricing, state: any) => {
      return this.closeoutService.getFinalPricing(state.estimates.selectedId).pipe(
        map(data => {
          return new FinalPricingLoaded(data);
        })
      )
    },
    onError: (action: LoadFinalPricing, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'LoadFinalPricing');
      return new FinalPricingLoadError(error);
    }
  });

  loadFinalPricingUsingLineItemData$ = createEffect(() =>
  this.actions$.pipe(
    ofType(CloseoutActionTypes.LoadFinalPricingUsingLineItemData),
    concatMap((action: LoadFinalPricingUsingLineItemData) =>
       this.closeoutService.getFinalPricingUsingLineItemData(action.payload.selectedEstimateId, action.payload.lineItemPayload).pipe(
        map((data) => {
          return new FinalPricingLoaded(data);
        }),
        catchError((error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'LoadFinalPricingUsingLineItemData');
          return of(new FinalPricingLoadError(error));
        })
      )
    )
  )
);

  @Effect()
  updateFinalPricing$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateFinalPricingPayloadModel, {
    run: (action: CreateFinalPricingPayloadModel, state: any) => {
      const payload = action.payload;
      payload.id = !payload.id ? state.closeout.finalPricing.id : payload.id;
      return this.closeoutService.saveFinalPricing(payload).pipe(
        concatMap(data =>
          [
            new CreateFinalPricingPayloadModelSaved(data),
          ]
        ));
    },
    onError: (action: CreateFinalPricingPayloadModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'CreateFinalPricingPayloadModel');
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateFinalPricingTotals$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateTotals, {
    run: (action: UpdateTotals, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.footerTax = action.payload.footerTax;
      payload.footerOverhead = action.payload.footerOverhead;
      payload.footerMarkup = action.payload.footerMarkup;

      return this.closeoutService.updateFinalPricingTotals(payload).pipe(
        concatMap(data =>
          [
            new FinalPricingTotalsUpdated(data),
          ]
        ));
    },
    onError: (action: UpdateTotals, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'CreateFinalPricingPayloadModel');
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateMaterialFinalPricing$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateMaterialPricingModel, {
    run: (action: UpdateMaterialPricingModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.materialPricing = action.payload;

      return this.closeoutService.updateMaterialPricing(payload).pipe(
        map(data => {
          return new MaterialPricingUpdated(data);
        })
      )
    },
    onError: (action: UpdateMaterialPricingModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateMaterialPricingModel');
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateLaborFinalPricing$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateLaborPricingModel, {
    run: (action: UpdateLaborPricingModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.laborPricing = action.payload;

      return this.closeoutService.updateLaborPricing(payload).pipe(
        map(data => {
          return new LaborPricingUpdated(data);
        })
      )
    },
    onError: (action: UpdateLaborPricingModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateLaborPricingModel');
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateRentalEquipmentFinalPricing$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateRentalEquipmentPricingModel, {
    run: (action: UpdateRentalEquipmentPricingModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.rentalEquipmentPricing = action.payload;

      return this.closeoutService.adjustRentalEquipment(payload).pipe(
        map(data => {
          return new RentalEquipmentUpdated(data);
        })
      )
    },
    onError: (action: UpdateRentalEquipmentPricingModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateRentalEquipmentPricingModel');
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateGeneralExpenseFinalPricing$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateGeneralExpensePricingModel, {
    run: (action: UpdateGeneralExpensePricingModel, state: CloseoutPartialState) => {

      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.generalExpensePricing = action.payload;

      return this.closeoutService.adjustGeneralExpense(payload).pipe(
        map(data => {
          return new GeneralExpenseUpdated(data);
        })
      )
    },
    onError: (action: UpdateGeneralExpensePricingModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateGeneralExpensePricingModel');
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateSubContractorsFinalPricing$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateSubContractorsPricingModel, {
    run: (action: UpdateSubContractorsPricingModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.subContractorsPricing = action.payload;

      return this.closeoutService.adjustSubContractor(payload).pipe(
        map(data => {
          return new SubContractorUpdated(data);
        })
      )
    },
    onError: (action: UpdateSubContractorsPricingModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateSubContractorsPricingModel');
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });
  //END FINAL PRICING

  //BEGIN BREAKDOWN FACTORING
  @Effect()
  loadBreakdownFactoring$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadBreakdown, {
    run: (action: LoadBreakdown, state: any) => {
      return this.closeoutService.getBreakdown(state.estimates.selectedId).pipe(
        map(data => {
          return new BreakdownLoaded(data);
        })
      )
    },
    onError: (action: LoadBreakdown, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'LoadBreakdown');
      return new FinalPricingLoadError(error);
    }
  });

  @Effect()
  updateBreakdowns$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateBreakdownPayloadModel, {
    run: (action: CreateBreakdownPayloadModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.selectedBreakdown = action.payload.selectedBreakdown;
      return this.closeoutService.saveBreakdown(payload).pipe(
        concatMap(data =>
          [
            new CreateBreakdownPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: CreateBreakdownPayloadModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'CreateBreakdownPayloadModel');
      return new CreateBreakdownPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateGlobalFactorBreakdowns$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateGlobalFactorsModel, {
    run: (action: UpdateGlobalFactorsModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.globalFactors = action.payload;

      return this.closeoutService.saveBreakdown(payload).pipe(
        concatMap(data =>
          [
            new CreateBreakdownPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: UpdateGlobalFactorsModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateGlobalFactorsModel');
      return new CreateBreakdownPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateSystemBreakdowns$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateSystemsBreakdownsModel, {
    run: (action: UpdateSystemsBreakdownsModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.systemBreakdowns = action.payload;

      return this.closeoutService.saveBreakdown(payload).pipe(
        concatMap(data =>
          [
            new CreateBreakdownPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: UpdateSystemsBreakdownsModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateSystemsBreakdownsModel');
      return new CreateBreakdownPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateDrawingBreakdowns$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateDrawingsBreakdownsModel, {
    run: (action: UpdateDrawingsBreakdownsModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.drawingBreakdowns = action.payload;

      return this.closeoutService.saveBreakdown(payload).pipe(
        concatMap(data =>
          [
            new CreateBreakdownPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: UpdateDrawingsBreakdownsModel, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateDrawingsBreakdownsModel');
      return new CreateBreakdownPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateWbsBreakdowns$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateWbsBreakdownsModel, {
    run: (action: UpdateWbsBreakdownsModel, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.wbsBreakdowns = action.payload;

      return this.closeoutService.saveBreakdown(payload).pipe(
        concatMap(data =>
          [
            new CreateBreakdownPayloadModelSaved(data),
            new LoadFinalPricing()
          ]
        ));
    },
    onError: (action: UpdateWbsBreakdownsModel, error) => {
      this.apiErrorRaise(error, 'UpdateWbsBreakdownsModel');
      return new CreateBreakdownPayloadModelSaveError(error);
    }
  });

  //END BREAKDOWN FACTORING

  //START CLOSEOUT USING LINE ITEM DATA
  @Effect()
  loadTotalLaborFromLineItem$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadTotalLaborFromLineItem, {
    run: (action: LoadTotalLaborFromLineItem, state: any) => {
      return this.closeoutService.getTotalLaborFromLineItem(action.selectedEstimateId).pipe(
        map((data) => {
          return new LoadTotalLaborFromLineItemSuccess(data);
        })
      );
    },
    onError: (action: LoadTotalLaborFromLineItem, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'LoadTotalLaborFromLineItem');
      return new LoadLineItemError(error);
    },
  });

  @Effect()
  loadTotalPriceFromLineItem$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadTotalPriceFromLineItem, {
    run: (action: LoadTotalPriceFromLineItem, state: any) => {
      return this.closeoutService.getTotalPriceFromLineItem(action.selectedEstimateId).pipe(
        map((data) => {
          return new LoadTotalPriceFromLineItemSuccess(data);
        })
      );
    },
    onError: (action: LoadTotalPriceFromLineItem, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'LoadTotalPriceFromLineItem');
      return new LoadLineItemError(error);
    },
  });

  @Effect()
  loadLaborDetailFromLineItem$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadLaborDetailFromLineItem, {
    run: (action: LoadLaborDetailFromLineItem, state: any) => {
      return this.closeoutService.getLaborDetailFromLineItem(action.selectedEstimateId).pipe(
        map((data) => {
          return new LoadLaborDetailFromLineItemSuccess({drawingBreakdowns: data.item1, wbsBreakdowns: data.item2});
        })
      );
    },
    onError: (action: LoadLaborDetailFromLineItem, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'LoadLaborDetailFromLineItem');
      return new LoadLineItemError(error);
    },
  });

  @Effect()
  loadBreakdownFactoringUsingLineItemData$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadBreakdownUsingLineItemData, {
    run: (action: LoadBreakdownUsingLineItemData, state: any) => {
      return this.closeoutService.getBreakdownUsingLineItemData(state.estimates.selectedId, action.payload).pipe(
        map(data => {
          return new BreakdownLoadedUsingLineItemData(data);
        })
      )
    },
    onError: (action: LoadBreakdownUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'LoadBreakdownUsingLineItemData');
      return new FinalPricingLoadUsingLineItemDataError(error);
    }
  });

  @Effect()
  updateBreakdownsUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateBreakdownPayloadModelUsingLineItemData, {
    run: (action: CreateBreakdownPayloadModelUsingLineItemData, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.selectedBreakdown = action.payload.selectedBreakdown;
      return this.closeoutService.saveBreakdownUsingLineItemData(payload).pipe(
        concatMap(data =>
          [
            new CreateBreakdownPayloadModelUsingLineItemDataSaved(data),
            new CreateLineItemPayload()
          ]
        ));
    },
    onError: (action: CreateBreakdownPayloadModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'CreateBreakdownPayloadModelUsingLineItemData');
      return new CreateBreakdownPayloadModelUsingLineItemDataSaveError(error);
    }
  });

  @Effect()
  updateGlobalFactorBreakdownsUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateGlobalFactorsModelUsingLineItemData, {
    run: (action: UpdateGlobalFactorsModelUsingLineItemData, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.globalFactors = action.payload;

      return this.closeoutService.saveBreakdownUsingLineItemData(payload).pipe(
        concatMap(data =>
          [
            new CreateBreakdownPayloadModelUsingLineItemDataSaved(data),
            new CreateLineItemPayload()
          ]
        ));
    },
    onError: (action: UpdateGlobalFactorsModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateGlobalFactorsModelUsingLineItemData');
      return new CreateBreakdownPayloadModelUsingLineItemDataSaveError(error);
    }
  });

  @Effect()
  updateSystemBreakdownsUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateSystemsBreakdownsModelUsingLineItemData, {
    run: (action: UpdateSystemsBreakdownsModelUsingLineItemData, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.systemBreakdowns = action.payload;

      return this.closeoutService.saveBreakdownUsingLineItemData(payload).pipe(
        concatMap(data =>
          [
            new CreateBreakdownPayloadModelUsingLineItemDataSaved(data),
            new CreateLineItemPayload()
          ]
        ));
    },
    onError: (action: UpdateSystemsBreakdownsModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateSystemsBreakdownsModelUsingLineItemData');
      return new CreateBreakdownPayloadModelUsingLineItemDataSaveError(error);
    }
  });

  @Effect()
  updateDrawingBreakdownsUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateDrawingsBreakdownsModelUsingLineItemData, {
    run: (action: UpdateDrawingsBreakdownsModelUsingLineItemData, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.drawingBreakdowns = action.payload;

      return this.closeoutService.saveBreakdownUsingLineItemData(payload).pipe(
        concatMap(data =>
          [
            new CreateBreakdownPayloadModelUsingLineItemDataSaved(data),
            new CreateLineItemPayload()
          ]
        ));
    },
    onError: (action: UpdateDrawingsBreakdownsModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateDrawingsBreakdownsModelUsingLineItemData');
      return new CreateBreakdownPayloadModelUsingLineItemDataSaveError(error);
    }
  });

  @Effect()
  updateWbsBreakdownsUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateWbsBreakdownsModelUsingLineItemData, {
    run: (action: UpdateWbsBreakdownsModelUsingLineItemData, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
      payload.wbsBreakdowns = action.payload;

      return this.closeoutService.saveBreakdownUsingLineItemData(payload).pipe(
        concatMap(data =>
          [
            new CreateBreakdownPayloadModelUsingLineItemDataSaved(data),
            new CreateLineItemPayload()
          ]
        ));
    },
    onError: (action: UpdateWbsBreakdownsModelUsingLineItemData, error) => {
      this.apiErrorRaise(error, 'UpdateWbsBreakdownsModelUsingLineItemData');
      return new CreateBreakdownPayloadModelUsingLineItemDataSaveError(error);
    }
  });

  @Effect()
  saveEquipmentUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateEquipmentPayloadModelUsingLineItemData, {
    run: (action: CreateEquipmentPayloadModelUsingLineItemData, state: any) => {
      const stateEstimates = { ...state[ESTIMATE_FEATURE_KEY] };
      action.payload.estimateId = stateEstimates.selectedId;
      return this.closeoutService.saveEquipment(action.payload).pipe(
        concatMap(data =>
          [
            new CreateEquipmentPayloadModelUsingLineItemDataSaved(data),
            new CreateLineItemPayload()
          ]
        ));
    },
    onError: (action: CreateEquipmentPayloadModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'CreateEquipmentPayloadModelUsingLineItemData');
      return new CreateEquipmentPayloadModelUsingLineItemDataSaveError(error);
    }
  });

  @Effect()
  saveGeneralExpenseUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateGeneralExpensePayloadModelUsingLineItemData, {
    run: (action: CreateGeneralExpensePayloadModelUsingLineItemData, state: any) => {
      const stateEstimates = { ...state[ESTIMATE_FEATURE_KEY] };
      action.payload.estimateId = stateEstimates.selectedId;
      return this.closeoutService.saveGeneralExpense(action.payload).pipe(
        concatMap(data =>
          [
            new CreateGeneralExpensePayloadModelUsingLineItemDataSaved(data),
            new CreateLineItemPayload()
          ]
        ));
    },
    onError: (action: CreateGeneralExpensePayloadModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'CreateGeneralExpensePayloadModelUsingLineItemData');
      return new CreateGeneralExpensePayloadModelUsingLineItemDataSaveError(error);
    }
  });

  @Effect()
  updateSubUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateSubPayloadModelUsingLineItemData, {
    run: (action: UpdateSubPayloadModelUsingLineItemData, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].sub };
      const idx = payload.groups.findIndex(x => x.id === action.payload.id);
      if (idx !== -1) {
        payload.groups[idx] = action.payload;
      }
      else {
        payload.groups.push(action.payload);
      }
      return this.closeoutService.saveSub(payload).pipe(
        concatMap(data =>
          [
            new CreateSubPayloadModelUsingLineItemDataSaved(data),
            new CreateLineItemPayload()
          ]
        ));
    },
    onError: (action: UpdateSubPayloadModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateSubPayloadModelUsingLineItemData');
      return new CreateSubPayloadModelUsingLineItemDataSaveError(error);
    }
  });

  @Effect()
  updateQuoteUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateQuoteSubPayloadModelUsingLineItemData, {
    run: (action: UpdateQuoteSubPayloadModelUsingLineItemData, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].sub };
      for (let i = 0; i < payload.groups.length; i++) {
        const idx = payload.groups[i].subContractors.findIndex(x => x.id === action.payload.id);
        if (idx !== -1) {
          payload.groups[i].subContractors[idx] = action.payload;
          break;
        }
      }
      return this.closeoutService.saveSub(payload).pipe(
        concatMap(data =>
          [
            new CreateSubPayloadModelUsingLineItemDataSaved(data),
            new CreateLineItemPayload()
          ]
        ));
    },
    onError: (action: UpdateQuoteSubPayloadModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateQuoteSubPayloadModelUsingLineItemData');
      return new CreateSubPayloadModelUsingLineItemDataSaveError(error);
    }
  });

  @Effect()
  saveLaborUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.CreateLaborPayloadModelUsingLineItemData, {
    run: (action: CreateLaborPayloadModelUsingLineItemData, state: any) => {
      const stateEstimates = { ...state[ESTIMATE_FEATURE_KEY] };
      action.payload.estimateId = stateEstimates.selectedId;
      return this.closeoutService.saveLabor(action.payload).pipe(
        concatMap(data =>
          [
            new CreateLaborPayloadModelUsingLineItemDataSaved(data),
            new CreateLineItemPayload()
          ]
        ));
    },
    onError: (action: CreateLaborPayloadModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'CreateLaborPayloadModelUsingLineItemData');
      return new CreateLaborPayloadModelUsingLineItemDataSaveError(error);
    }
  });

  @Effect()
  updateMaterialFinalPricingUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateMaterialPricingModelUsingLineItemData, {
    run: (action: UpdateMaterialPricingModelUsingLineItemData, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.materialPricing = action.payload;

      return this.closeoutService.updateMaterialPricingUsingLineItemData(payload).pipe(
        map(data => {
          return new MaterialPricingUpdatedUsingLineItemData(data);
        })
      )
    },
    onError: (action: UpdateMaterialPricingModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateMaterialPricingModelUsingLineItemData');
      return new CreateFinalPricingPayloadModelUsingLineItemDataSaveError(error);
    }
  });

  @Effect()
  updateLaborFinalPricingUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateLaborPricingModelUsingLineItemData, {
    run: (action: UpdateLaborPricingModelUsingLineItemData, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.laborPricing = action.payload;

      return this.closeoutService.updateLaborPricingUsingLineItemData(payload).pipe(
        map(data => {
          return new LaborPricingUpdatedUsingLineItemData(data);
        })
      )
    },
    onError: (action: UpdateLaborPricingModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateLaborPricingModelUsingLineItemData');
      return new CreateFinalPricingPayloadModelUsingLineItemDataSaveError(error);
    }
  });

  @Effect()
  updateRentalEquipmentFinalPricingUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateRentalEquipmentPricingModelUsingLineItemData, {
    run: (action: UpdateRentalEquipmentPricingModelUsingLineItemData, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.rentalEquipmentPricing = action.payload;

      return this.closeoutService.adjustRentalEquipmentUsingLineItemData(payload).pipe(
        map(data => {
          return new RentalEquipmentUpdatedUsingLineItemData(data);
        })
      )
    },
    onError: (action: UpdateRentalEquipmentPricingModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateRentalEquipmentPricingModelUsingLineItemData');
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateGeneralExpenseFinalPricingUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateGeneralExpensePricingModelUsingLineItemData, {
    run: (action: UpdateGeneralExpensePricingModelUsingLineItemData, state: CloseoutPartialState) => {

      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.generalExpensePricing = action.payload;

      return this.closeoutService.adjustGeneralExpenseUsingLineItemData(payload).pipe(
        map(data => {
          return new GeneralExpenseUpdatedUsingLineItemData(data);
        })
      )
    },
    onError: (action: UpdateGeneralExpensePricingModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateGeneralExpensePricingModelUsingLineItemData');
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateSubContractorsFinalPricingUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateSubContractorsPricingModelUsingLineItemData, {
    run: (action: UpdateSubContractorsPricingModelUsingLineItemData, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.subContractorsPricing = action.payload;

      return this.closeoutService.adjustSubContractorUsingLineItemData(payload).pipe(
        map(data => {
          return new SubContractorUpdatedUsingLineItemData(data);
        })
      )
    },
    onError: (action: UpdateSubContractorsPricingModelUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateSubContractorsPricingModelUsingLineItemData');
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  updateFinalPricingTotalsUsingLineItemData$ = this.dataPersistence.pessimisticUpdate(CloseoutActionTypes.UpdateTotalsUsingLineItemData, {
    run: (action: UpdateTotalsUsingLineItemData, state: CloseoutPartialState) => {
      const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
      payload.footerTax = action.payload.footerTax;
      payload.footerOverhead = action.payload.footerOverhead;
      payload.footerMarkup = action.payload.footerMarkup;

      return this.closeoutService.updateFinalPricingTotalsUsingLineItemData(payload).pipe(
        concatMap(data =>
          [
            new FinalPricingTotalsUpdatedUsingLineItemData(data),
          ]
        ));
    },
    onError: (action: UpdateTotalsUsingLineItemData, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'UpdateTotalsUsingLineItemData');
      return new CreateFinalPricingPayloadModelSaveError(error);
    }
  });

  @Effect()
  createLineItemPayload$ = this.dataPersistence.fetch(CloseoutActionTypes.CreateLineItemPayload, {
    run: (action: CreateLineItemPayload, state: any) => {
      const closeoutState = state[CLOSEOUT_FEATURE_KEY];

      const lineItemTotalLabor = closeoutState.lineItemTotalLabor ?? 0;
      const lineItemTotalPrice = closeoutState.lineItemTotalPrice ?? 0;
      const lineItemDrawingBreakdowns = closeoutState.lineItemDrawingBreakdowns ?? [];
      const lineItemWbsBreakdowns = closeoutState.lineItemWbsBreakdowns ?? [];

      const selectedEstimateId = state[ESTIMATE_FEATURE_KEY].selectedId;

      const lineItemPayload: BreakdownsPayload = {
        drawingBreakdowns: lineItemDrawingBreakdowns,
        systemBreakdowns: [],
        totalLabor: lineItemTotalLabor,
        totalPrice: lineItemTotalPrice,
        wbsBreakdowns: lineItemWbsBreakdowns,
      };

      return new LoadFinalPricingUsingLineItemData({selectedEstimateId,lineItemPayload})
    },
    onError: (action: CreateLineItemPayload, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'CreateLineItemPayload');
      return new CreateLineItemPayloadError(error);
    }
  });

  //END CLOSEOUT USING LINE ITEM DATA

  errorMessage = { customText: '', error: '' }

  private apiErrorRaise(error: any, action: string) {
    if (error instanceof HttpErrorResponse) {
      //Backend returns unsuccessful response codes such as 404, 500 etc.
      console.error('Backend returned status code: ', error.status);
      console.error('Response body:', error.message);
      this.errorMessage.customText = "Backend returned error message in action: " + action + ".";
      this.errorMessage.error = JSON.stringify(error.message);
    }
    else {
      //A client-side or network error occurred.
      console.error('A client-side or network error occurred: ', error.message);
      this.errorMessage.customText = "A client-side or network error occurred in action: " + action + ".";
      this.errorMessage.error = JSON.stringify(error.message);
    }
    this.closeoutFacade.raiseApiError(this.errorMessage);
  }
}
