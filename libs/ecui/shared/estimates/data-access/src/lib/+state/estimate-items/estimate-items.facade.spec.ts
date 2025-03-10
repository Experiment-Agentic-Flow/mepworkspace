//TODO: VJ Modified lots of methods. Need to write test cases
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { EstimateItemsEffects } from './estimate-items.effects';
import { EstimateItemsFacade } from './estimate-items.facade';
import { EstimateItemsState, estimateItemsReducer, initialEstimateItemsState } from './estimate-items.reducer';
import { HttpClientModule } from '@angular/common/http';
import { SelectEstimateItems, AddEstimateItem, ClearEstimateItemsState, SelectEstimateItem, DeleteEstimateItem, UpdateEstimateItem } from './estimate-items.actions';
import { MEPAuditViewEstimateItemDto } from '../../models/dto/estimate-item';
import { EstimatesConfig } from '../../config/estimate.config';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

interface TestSchema {
  estimateItems: EstimateItemsState;
}

const config: EstimatesConfig = <any>{ takeoffURI: 'https://dev-takeoffTest' };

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
    secondaryPayload: string = '',
    payload = null
  ): MEPAuditViewEstimateItemDto => ({
    groupId,
    groupOrder,
    itemId,
    auditType,
    primaryPayload,
    secondaryPayload,
    payload
  });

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

  it('selectEstimateItems should dispatch appropriate action', () => {
      facade.selectEstimateItems('1');
      expect(dispatchSpy).toHaveBeenCalledWith(new SelectEstimateItems('1'));
  });

  it('addEstimateItem should dispatch appropriate action', () => {
      const estimateItem = createEstimateItem('1');
      facade.addEstimateItem(estimateItem);
      expect(dispatchSpy).toHaveBeenCalledWith(new AddEstimateItem(estimateItem));
  });

  it('clearEstimateItemsState should dispatch appropriate action', () => {
      facade.clearEstimateItemsState();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearEstimateItemsState());
  });

  it('selectEstimateItem should dispatch SelectEstimateItem action', () => {
    facade.selectEstimateItem({id: '1'} as any );
    expect(dispatchSpy).toHaveBeenCalledWith(new SelectEstimateItem({id: '1'} as any));
  });

  it('deleteEstimateItem should dispatch DeleteEstimateItem action', () => {
    facade.deleteEstimateItem('1', '2');
    expect(dispatchSpy).toHaveBeenCalledWith(new DeleteEstimateItem({itemId: '1', estimateId: '2'} as any));
  });

  it('updateEstimateItem should dispatch UpdateEstimateItem action', () => {
    const patch = new JsonPatch();
    facade.updateEstimateItem('1', patch);
    expect(dispatchSpy).toHaveBeenCalledWith(new UpdateEstimateItem('1', patch));
  });  

});
