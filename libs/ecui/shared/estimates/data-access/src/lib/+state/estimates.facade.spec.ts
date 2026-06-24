import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { Store, StoreModule } from '@ngrx/store';

import { EstimatesEffects } from './estimates.effects';
import { EstimatesFacade } from './estimates.facade';

import { HttpClientModule } from '@angular/common/http';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { Currency } from '@hcworkspace/ecui/utils-common-model';
import {
  EstimateStatus,
  LaborUnits,
  MeasurementSystem,
  PhysicalDrawing,
  SubJob,
} from '@hcworkspace/shared/estimating/estimates/model';
import { EMPTY, of } from 'rxjs';
import { EstimatesConfig } from '../config/estimate.config';
import { MEPEstimateDto } from '../models/dto/mep-estimate-dto';
import { CreateMEPEstimateDto } from '../models/dto/create-mep-estimate-dto';
import {
  ClearCreatedEstimate,
  ClearDeletedEstimate,
  ClearEstimatesState,
  CreateEstimate,
  DeleteEstimate,
  LoadEstimates,
  OpeningCanvasTab,
  SelectEstimate,
  UpdateEstimate,
} from './estimates.actions';
import { estimatesReducer } from './estimates.reducer';
import { EstimatesState, initialEstimatesState } from './estimates-state.interface';
import { estimatesQuery } from './estimates.selectors';
import { ESTIMATE_DATA_BASE_URI } from '@hcworkspace/shared/estimating/estimates/tokens';

interface TestSchema {
  estimates: EstimatesState;
}

const estimateURI = 'https://dev-estimateDataTest';
const config: EstimatesConfig = <any>{ takeoffURI: estimateURI };


describe('EstimatesFacade', () => {
  let facade: EstimatesFacade;
  let store: Store<TestSchema>;
  let dispatchSpy: jest.SpyInstance;

  const createEstimate = (
    id: string,
    name: string = '',
    estimatorName: string = '',
    createdDate: Date = undefined,
    modifiedDate: Date = undefined,
    customPayload: string = '',
    isDeleted: boolean = true,
    projectId: string,
    // shared estimate models
    estimateid: string, // the end user creates this value, it's for their use only and it's not to be confused with an identifier
    dueDate: Date,
    measurementSystem: MeasurementSystem,
    laborUnits: LaborUnits,
    availableLaborUnits: LaborUnits[],
    priceUpdateAvailable: boolean,
    datePriceUpdateAvailable: Date,
    physicalDrawings: PhysicalDrawing[],
    currency: Currency,
    mcaaLaborChosen: boolean,
    region: Region,
    industry: Industry,
    status: EstimateStatus,
    contentLanguage: string,
    isModelBased: boolean,
    projectName: string,
    firstDrawingThumbUri?: string,
    version?: number,
    subJobs?: SubJob[]
  ): MEPEstimateDto => ({
    id,
    name: name || `name-${id}`,
    estimatorName,
    createdDate,
    modifiedDate,
    customPayload,
    isDeleted,
    projectId,
    estimateid,
    dueDate,
    measurementSystem,
    laborUnits,
    availableLaborUnits,
    priceUpdateAvailable,
    datePriceUpdateAvailable,
    physicalDrawings,
    currency,
    mcaaLaborChosen,
    region,
    industry,
    status,
    contentLanguage,
    isModelBased,
    projectName,
    firstDrawingThumbUri,
    version,
    subJobs,
  });

  beforeEach(() => {
    @NgModule({
      imports: [
        StoreModule.forFeature('estimates', estimatesReducer, { initialState: initialEstimatesState }),
        EffectsModule.forFeature([EstimatesEffects]),
      ],
      providers: [
        EstimatesFacade,
        { provide: EstimatesConfig, useFactory: () => config },
        { provide: ESTIMATE_DATA_BASE_URI, useFactory: () => estimateURI },
      ],
    })
    class CustomFeatureModule {}

    @NgModule({
      imports: [HttpClientModule, StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
    })
    class RootModule {}
    TestBed.configureTestingModule({ imports: [RootModule] });

    store = TestBed.inject(Store);
    facade = TestBed.inject(EstimatesFacade);
    dispatchSpy = jest.spyOn(store, 'dispatch');
  });

  describe('loadAll', () => {
    it('should dispatch LoadEstimates action and reflect empty initial state when loading all estimates', async () => {
      const list = await firstValueFrom(facade.allEstimates$);
      const isLoaded = await firstValueFrom(facade.loaded$);
      const error = await firstValueFrom(facade.error$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);
      expect(error).toBeNull();

      facade.loadAll();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(new LoadEstimates());
    });
  });

  describe('selectedEstimateId$', () => {
    it('should emit the selected estimate id from the store selector when subscribed', () => {
      const selectSpy = jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === estimatesQuery.getSelectedId) {
          return of('selected-id');
        }
        return EMPTY;
      });

      const subject = new EstimatesFacade(store);

      const emits = [];
      subject.selectedEstimateId$.subscribe((val) => {
        emits.push(val);
      });

      expect(selectSpy).toHaveBeenCalled();
      expect(emits.length).toBe(1);
      expect(emits[0]).toBe('selected-id');
    });
  });

  describe('createEstimate', () => {
    it('should dispatch appropriate action when creating an estimate', () => {
      const estimate = new CreateMEPEstimateDto('user', 'test');
      facade.createEstimate(estimate);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(new CreateEstimate(estimate));
    });
  });

  describe('updateEstimate', () => {
    it('should dispatch appropriate action when updating an estimate', () => {
      const estimate = createEstimate(
        '1',
        'test 1',
        'XYZ',
        new Date(),
        new Date(),
        'something',
        false,
        '2',
        '1',
        new Date(),
        null,
        null,
        [],
        false,
        new Date(),
        [],
        null,
        false,
        null,
        null,
        null,
        '',
        false,
        'projectName',
        '',
        1,
        []
      );
      facade.updateEstimate(estimate);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(new UpdateEstimate(estimate));
    });
  });

  describe('deleteEstimate', () => {
    it('should dispatch appropriate action when deleting an estimate', () => {
      facade.deleteEstimate('1');
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(new DeleteEstimate('1'));
    });
  });

  describe('selectEstimate', () => {
    it('should dispatch appropriate action when selecting an estimate', () => {
      facade.selectEstimate('1');
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(new SelectEstimate('1'));
    });
  });

  describe('clearDeletedEstimate', () => {
    it('should dispatch appropriate action when clearing the deleted estimate', () => {
      facade.clearDeletedEstimate();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearDeletedEstimate());
    });
  });

  describe('clearEstimatesState', () => {
    it('should dispatch appropriate action when clearing the estimates state', () => {
      facade.clearEstimatesState();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearEstimatesState());
    });
  });

  describe('clearCreatedEstimate', () => {
    it('should dispatch appropriate action when clearing the created estimate', () => {
      facade.clearCreatedEstimate();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearCreatedEstimate());
    });
  });

  describe('openingCanvasTab', () => {
    it('should dispatch OpeningCanvasTab action when toggled on', () => {
      facade.openingCanvasTab(true);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(new OpeningCanvasTab(true));
    });

    it('should dispatch OpeningCanvasTab action when toggled off', () => {
      facade.openingCanvasTab(false);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(new OpeningCanvasTab(false));
    });
  });
});

// TODO: Finish
export class EstimatesFacadeStub {
  static provide() {
    return { provide: EstimatesFacade, useFactory: () => new EstimatesFacadeStub() };
  }

  get loaded$() {
    return of([]);
  }
  get allEstimates$() {
    return of([]);
  }
  get selectedEstimate$() {
    return of(undefined);
  }
  get deletedEstimate$() {
    return of(undefined);
  }
  get error$() {
    return of(null);
  } // Use undefined?
  get createdEstimate$() {
    return of(undefined);
  }
  get getUpdated$() {
    return of(undefined);
  }
  get isCanvasTabOpening$() {
    return of(false);
  }

  loadAll() {}
  deleteEstimate() {}
  updateEstimate() {}
  clearEstimatesState() {}
  clearDeletedEstimate() {}
  createEstimate() {}
  selectEstimate() {}
  clearCreatedEstimate() {}
  clearUpdatedEstimate() {}
  openingCanvasTab() {}
}
