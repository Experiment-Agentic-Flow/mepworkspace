import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';
import { EstimatesEffects } from './estimates.effects';
import { EstimatesFacade } from './estimates.facade';

import { LoadEstimates, EstimatesLoaded, CreateEstimate, UpdateEstimate, DeleteEstimate, SelectEstimate, ClearDeletedEstimate, ClearEstimatesState } from './estimates.actions';
import { EstimatesState, estimatesReducer, initialEstimatesState } from './estimates.reducer';
import { EstimatesConfig } from '../config/estimate.config';
import { HttpClientModule } from '@angular/common/http';
import { MEPEstimateDto, CreateMEPEstimateDto } from '../models/dto/estimate';
import { EMPTY, of } from 'rxjs';
import { LaborUnits, PhysicalDrawing, Region, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MeasurementSystem, EstimateStatus, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { Currency } from '@hcworkspace/ecui/utils-common';
import { estimatesQuery } from './estimates.selectors';

interface TestSchema {
  estimates: EstimatesState;
}

const config: EstimatesConfig = <any>{ takeoffURI: 'https://dev-estimateTest' };

describe('EstimatesFacade', () => {
  let facade: EstimatesFacade;
  let store: Store<TestSchema>;
  let dispatchSpy: jasmine.Spy;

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
    priceUpdateAvailable: Boolean,
    datePriceUpdateAvailable: Date,
    physicalDrawings: PhysicalDrawing[],
    currency: Currency,
    mcaaLaborChosen: boolean,
    region: Region,
    industry: DiscriminatorIndustry,
    status: EstimateStatus,
    contentLanguage: string,
    isModelBased: boolean,
    firstDrawingRotation?: number,
    firstDrawingThumbUri?: string,
    version?: number,
    subJobs?: SubJob[],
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
    firstDrawingRotation,
    firstDrawingThumbUri,
    version,
    subJobs,
  });

  beforeEach(() => {
    @NgModule({
      imports: [StoreModule.forFeature('estimates', estimatesReducer, { initialState: initialEstimatesState }), EffectsModule.forFeature([EstimatesEffects])],
      providers: [EstimatesFacade, { provide: EstimatesConfig, useFactory: () => config }]
    })
    class CustomFeatureModule { }

    @NgModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
    })
    class RootModule { }
    TestBed.configureTestingModule({ imports: [RootModule] });

    store = TestBed.inject(Store);
    facade = TestBed.inject(EstimatesFacade);
    dispatchSpy = spyOn(store, 'dispatch');
  });

  it('loadAll should dispatch appropriate action', async done => {
    try {
      const list = await readFirst(facade.allEstimates$);
      const isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.loadAll();
      expect(dispatchSpy).toHaveBeenCalledWith(new LoadEstimates());

      done();
    } catch (err) {
      done.fail(err);
    }
  });

  describe('selectedEstimateId$', () => {
    it('should provide the selected estimate id from state', () => {
      spyOn(store, 'select').and.callFake((selector) => {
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

      expect(emits[0]).toBe('selected-id');
    });
  });

  it('createEstimate should dispatch appropriate action', async done => {
    try {
      const estimate = new CreateMEPEstimateDto('user', 'test');
      facade.createEstimate(estimate);
      expect(dispatchSpy).toHaveBeenCalledWith(new CreateEstimate(estimate));
      done();
    } catch (err) {
      done.fail(err);
    }
  });

  // FIX this:
  // TypeError: Cannot read property 'length' of null
  xit('updateEstimate should dispatch appropriate action', async done => {
    try {
      const estimate = createEstimate('1', 'test 1', 'XYZ', new Date(), new Date(), 'something', false, '2', '1', new Date(), null, null, false, new Date(), [], null, false, null, null, null, '', false, 1, '', 1, []);
      facade.updateEstimate(estimate);
      expect(dispatchSpy).toHaveBeenCalledWith(new UpdateEstimate(estimate));
      done();
    } catch (err) {
      done.fail(err);
    }
  });

  it('deleteEstimate should dispatch appropriate action', async done => {
    try {
      facade.deleteEstimate('1');
      expect(dispatchSpy).toHaveBeenCalledWith(new DeleteEstimate('1'));
      done();
    } catch (err) {
      done.fail(err);
    }
  });

  it('selectEstimate should dispatch appropriate action', async done => {
    try {
      facade.selectEstimate('1');
      expect(dispatchSpy).toHaveBeenCalledWith(new SelectEstimate('1'));
      done();
    } catch (err) {
      done.fail(err);
    }
  });

  it('clearDeletedEstimate should dispatch appropriate action', async done => {
    try {
      facade.clearDeletedEstimate();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearDeletedEstimate());
      done();
    } catch (err) {
      done.fail(err);
    }
  });

  it('clearEstimatesState should dispatch appropriate action', async done => {
    try {
      facade.clearEstimatesState();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearEstimatesState());
      done();
    } catch (err) {
      done.fail(err);
    }
  });
});

// TODO: Finish
export class EstimatesFacadeStub {
  static provide() { return { provide: EstimatesFacade, useFactory: () => new EstimatesFacadeStub() } }

  get loaded$() { return of([]); }
  get allEstimates$() { return of([]); }
  get seletedEstimate$() { return of(undefined); }
  get deletedEstimate$() { return of(undefined); }
  get error$() { return of(null); } // Use undefined?
  get createdEstimate$() { return of(undefined); }
  get getUpdated$() { return of(undefined); }

  loadAll() {}
  deleteEstimate() {}
  updateEstimate() {}
  clearEstimatesState() {}
  clearDeletedEstimate() {}
  createEstimate() {}
  selectEstimate () {}
}
