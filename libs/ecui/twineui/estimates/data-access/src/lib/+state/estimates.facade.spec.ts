import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';
import { EstimatesEffects } from './estimates.effects';
import { EcuiEstimatesFacade } from './estimates.facade';

import { LoadEstimates, EstimatesLoaded, CreateEstimate, UpdateEstimate, DeleteEstimate, SelectEstimate, ClearDeletedEstimate, ClearEstimatesState } from './estimates.actions';
import { EcuiEstimatesState, estimatesReducer, initialEstimatesState } from './estimates.reducer';
import { EcuiEstimatesConfig } from '../config/estimate.config';
import { HttpClientModule } from '@angular/common/http';
import { MEPEstimateDto, CreateMEPEstimateDto } from '../models/dto/estimate';
import { of } from 'rxjs';

interface TestSchema {
  estimates: EcuiEstimatesState;
}

const config: EcuiEstimatesConfig = <any>{ takeoffURI: 'https://dev-estimateTest' };

describe('EstimatesFacade', () => {
  let facade: EcuiEstimatesFacade;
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
    projectId: string
  ): MEPEstimateDto => ({
    id,
    name: name || `name-${id}`,
    estimatorName,
    createdDate,
    modifiedDate,
    customPayload,
    isDeleted,
    projectId
  });

  beforeEach(() => {
    @NgModule({
      imports: [StoreModule.forFeature('estimates', estimatesReducer, { initialState: initialEstimatesState }), EffectsModule.forFeature([EstimatesEffects])],
      providers: [EcuiEstimatesFacade, { provide: EcuiEstimatesConfig, useFactory: () => config }]
    })
    class CustomFeatureModule { }

    @NgModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
    })
    class RootModule { }
    TestBed.configureTestingModule({ imports: [RootModule] });

    store = TestBed.inject(Store);
    facade = TestBed.inject(EcuiEstimatesFacade);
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

  it('createEstimate should dispatch appropriate action', async done => {
    try {
      const estimate = new CreateMEPEstimateDto('user', 'test');
      facade.createEcuiEstimate(estimate);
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
      const estimate = createEstimate('1', 'test 1', 'XYZ', new Date(), new Date(), 'something', false, '2');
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
  static provide() { return { provide: EcuiEstimatesFacade, useFactory: () => new EstimatesFacadeStub() } }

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
  selectEstimate: () => {}
}
