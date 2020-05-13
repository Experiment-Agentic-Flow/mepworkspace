//TODO: VJ Modified lots of methods. Need to write test cases
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { EstimateItemsEffects } from './estimate-items.effects';
import { EstimateItemsFacade } from './estimate-items.facade';
import { EstimateItemsState, estimateItemsReducer, initialEstimateItemsState } from './estimate-items.reducer';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '../../config/models/TwinePersistConfig';
import { HttpClientModule } from '@angular/common/http';
import { SelectEstimateItems, AddEstimateItem, ClearEstimateItemsState } from './estimate-items.actions';
import { MEPAuditViewEstimateItemDto } from '../../estimate-items/models/dto/estimate-item';

interface TestSchema {
  estimateItems: EstimateItemsState;
}

const config: TwinePersistConfig = <any>{ takeoffURI: 'https://dev-takeOffTest' };

describe('EstimateItemsFacade', () => {
  let facade: EstimateItemsFacade;
  let store: Store<TestSchema>;
  let dispatchSpy: jasmine.Spy;

  const createEstimateItem = (
    groupId: string,
    groupOrder: number = 0,
    itemId: string = '',
    auditType: string = 'Takeoff',
    primaryPayload: string = '[]',
    secondaryPayload: string = ''
  ): MEPAuditViewEstimateItemDto => ({
    groupId,
    groupOrder,
    itemId,
    auditType,
    primaryPayload,
    secondaryPayload
  });

  beforeEach(() => {
    @NgModule({
      imports: [StoreModule.forFeature('estimateItems', estimateItemsReducer, { initialState: initialEstimateItemsState }), EffectsModule.forFeature([EstimateItemsEffects])],
      providers: [EstimateItemsFacade, { provide: TwinePersistConfigService, useFactory: () => config }]
    })
    class CustomFeatureModule { }

    @NgModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
    })
    class RootModule { }
    TestBed.configureTestingModule({ imports: [RootModule] });

    store = TestBed.get(Store);
    facade = TestBed.get(EstimateItemsFacade);
    dispatchSpy = spyOn(store, 'dispatch');
  });

  it('selectEstimateItems should dispatch appropriate action', async done => {
    try {
      facade.selectEstimateItems('1');
      expect(dispatchSpy).toHaveBeenCalledWith(new SelectEstimateItems('1'));
      done();
    } catch (err) {
      done.fail(err);
    }
  });

  it('addEstimateItem should dispatch appropriate action', async done => {
    try {
      let estimateItem = createEstimateItem('1');
      facade.addEstimateItem(estimateItem);
      expect(dispatchSpy).toHaveBeenCalledWith(new AddEstimateItem(estimateItem));
      done();
    } catch (err) {
      done.fail(err);
    }
  });

  it('clearEstimateItemsState should dispatch appropriate action', async done => {
    try {
      facade.clearEstimateItemsState();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearEstimateItemsState());
      done();
    } catch (err) {
      done.fail(err);
    }
  });
});
