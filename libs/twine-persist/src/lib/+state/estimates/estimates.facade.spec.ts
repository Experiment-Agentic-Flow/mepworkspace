import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';
import { EstimatesEffects } from './estimates.effects';
import { EstimatesFacade } from './estimates.facade';

import { LoadEstimates, EstimatesLoaded, CreateEstimate, UpdateEstimate, DeleteEstimate, SelectEstimate, ClearDeletedEstimate, ClearEstimatesState } from './estimates.actions';
import { EstimatesState, estimatesReducer, initialEstimatesState } from './estimates.reducer';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '../../config/models/TwinePersistConfig';
import { HttpClientModule } from '@angular/common/http';
import { MEPEstimateDto } from '../../estimates/models/dto/estimate';

interface TestSchema {
  estimates: EstimatesState;
}

const config: TwinePersistConfig = <any>{ takeoffURI: 'https://dev-estimateTest' };

describe('EstimatesFacade', () => {
  let facade: EstimatesFacade;
  let store: Store<TestSchema>;
  let dispatchSpy: jasmine.Spy;

  let createEstimate = (
    id: string,
    name: string = '',
    estimatorName: string = '',
    createdDate: Date = undefined,
    modifiedDate: Date = undefined,
    customPayload: string = '',
    isDeleted: boolean = true
  ): MEPEstimateDto => ({
    id,
    name: name || `name-${id}`,
    estimatorName,
    createdDate,
    modifiedDate,
    customPayload,
    isDeleted
  });

  beforeEach(() => {
    @NgModule({
      imports: [StoreModule.forFeature('estimates', estimatesReducer, { initialState: initialEstimatesState }), EffectsModule.forFeature([EstimatesEffects])],
      providers: [EstimatesFacade, { provide: TwinePersistConfigService, useFactory: () => config }]
    })
    class CustomFeatureModule { }

    @NgModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
    })
    class RootModule { }
    TestBed.configureTestingModule({ imports: [RootModule] });

    store = TestBed.get(Store);
    facade = TestBed.get(EstimatesFacade);
    dispatchSpy = spyOn(store, 'dispatch');
  });

  it('loadAll should dispatch appropriate action', async done => {
    try {
      let list = await readFirst(facade.allEstimates$);
      let isLoaded = await readFirst(facade.loaded$);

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
      const estimate = createEstimate('3')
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
      const estimate = createEstimate('1');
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
