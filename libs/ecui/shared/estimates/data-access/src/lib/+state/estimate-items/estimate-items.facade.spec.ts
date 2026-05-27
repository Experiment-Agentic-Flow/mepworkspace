//TODO: VJ Modified lots of methods. Need to write test cases
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { EstimateItemsEffects } from './estimate-items.effects';
import { EstimateItemsFacade } from './estimate-items.facade';
import { estimateItemsReducer, initialEstimateItemsState } from './estimate-items.reducer';
import { EstimateItemsState } from './estimate-items-state.interface';
import { HttpClientModule } from '@angular/common/http';
import { SelectEstimateItems, ClearEstimateItemsState, SelectEstimateItem, } from './estimate-items.actions';
import { EstimatesConfig } from '../../config/estimate.config';

interface TestSchema {
  estimateItems: EstimateItemsState;
}

const config: EstimatesConfig = <any>{ takeoffURI: 'https://dev-takeoffTest' };

describe('EstimateItemsFacade', () => {
  let facade: EstimateItemsFacade;
  let store: Store<TestSchema>;
  let dispatchSpy: jasmine.Spy;

  beforeEach(() => {
    @NgModule({
      imports: [StoreModule.forFeature('estimateItems', estimateItemsReducer, { initialState: initialEstimateItemsState }), EffectsModule.forFeature([EstimateItemsEffects])],
      providers: [EstimateItemsFacade, { provide: EstimatesConfig, useFactory: () => config }]
    })
    class CustomFeatureModule { }

    @NgModule({
      imports: [HttpClientModule, StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
    })
    class RootModule { }
    TestBed.configureTestingModule({ imports: [RootModule] });

    store = TestBed.inject(Store);
    facade = TestBed.inject(EstimateItemsFacade);
    dispatchSpy = spyOn(store, 'dispatch');
  });

  describe('selectEstimateItems', () => {
    it('should dispatch appropriate action', () => {
      facade.selectEstimateItems('1');
      expect(dispatchSpy).toHaveBeenCalledWith(new SelectEstimateItems('1'));
    });
  });

  describe('clearEstimateItemsState', () => {
    it('should dispatch appropriate action', () => {
      facade.clearEstimateItemsState();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearEstimateItemsState());
    });
  });

  describe('selectEstimateItem', () => {
    it('should dispatch SelectEstimateItem action', () => {
      facade.selectEstimateItem({id: '1'} as any );
      expect(dispatchSpy).toHaveBeenCalledWith(new SelectEstimateItem({id: '1'} as any));
    });
  });

});
