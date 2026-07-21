import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { provideMockStore, MockStore } from '@ngrx/store/testing';

import { EstimateItemsEffects } from './estimate-items.effects';
import { EstimateItemsFacade } from './estimate-items.facade';
import { estimateItemsReducer, initialEstimateItemsState } from './estimate-items.reducer';
import { EstimateItemsState } from './estimate-items-state.interface';
import { HttpClientModule } from '@angular/common/http';
import { SelectEstimateItems, ClearEstimateItemsState, SelectEstimateItem } from './estimate-items.actions';
import { EstimatesConfig } from '../../config/estimate.config';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';

interface TestSchema {
  estimateItems: EstimateItemsState;
}

const config: EstimatesConfig = <any>{ takeoffURI: 'https://dev-takeoffTest' };

describe('EstimateItemsFacade dispatch methods', () => {
  let facade: EstimateItemsFacade;
  let store: Store<TestSchema>;
  let dispatchSpy: jest.SpyInstance;

  beforeEach(() => {
    @NgModule({
      imports: [
        StoreModule.forFeature('estimateItems', estimateItemsReducer, { initialState: initialEstimateItemsState }),
        EffectsModule.forFeature([EstimateItemsEffects]),
      ],
      providers: [EstimateItemsFacade, { provide: EstimatesConfig, useFactory: () => config }],
    })
    class CustomFeatureModule {}

    @NgModule({
      imports: [HttpClientModule, StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
    })
    class RootModule {}
    TestBed.configureTestingModule({ imports: [RootModule] });

    store = TestBed.inject(Store);
    facade = TestBed.inject(EstimateItemsFacade);
    dispatchSpy = jest.spyOn(store, 'dispatch');
  });

  describe('selectEstimateItems', () => {
    it('should dispatch SelectEstimateItems action when called with an id', () => {
      facade.selectEstimateItems('1');
      expect(dispatchSpy).toHaveBeenCalledWith(new SelectEstimateItems('1'));
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('clearEstimateItemsState', () => {
    it('should dispatch ClearEstimateItemsState action when called', () => {
      facade.clearEstimateItemsState();
      expect(dispatchSpy).toHaveBeenCalledWith(new ClearEstimateItemsState());
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('selectEstimateItem', () => {
    it('should dispatch SelectEstimateItem action when called with an estimate item', () => {
      facade.selectEstimateItem({ id: '1' } as any);
      expect(dispatchSpy).toHaveBeenCalledWith(new SelectEstimateItem({ id: '1' } as any));
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
    });
  });
});

describe('EstimateItemsFacade observable properties', () => {
  let mockStore: MockStore;
  let facade: EstimateItemsFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EstimateItemsFacade,
        { provide: EstimatesConfig, useFactory: () => config },
        provideMockStore({ initialState: { estimateItems: initialEstimateItemsState } }),
      ],
    });

    mockStore = TestBed.inject(MockStore);
    facade = TestBed.inject(EstimateItemsFacade);
  });

  it('should expose selectedEstimateItems$ that emits items from store state when state has items', () => {
    const mockItems = [{ id: '1', name: 'Item 1' }];
    mockStore.setState({ estimateItems: { ...initialEstimateItemsState, item: mockItems } });

    let result: any;
    facade.selectedEstimateItems$.subscribe((items) => (result = items));

    expect(result).toEqual(mockItems);
  });

  it('should expose selectedEstimateItems$ that emits undefined when state is initial', () => {
    let result: any = 'not-set';
    facade.selectedEstimateItems$.subscribe((items) => (result = items));

    expect(result).toBeUndefined();
  });

  it('should expose selectedEstimateItem$ that emits selected item from store state when an item is selected', () => {
    const selectedItem: EstimateItemModel = { id: '42' } as any;
    mockStore.setState({ estimateItems: { ...initialEstimateItemsState, selectedEstimateItem: selectedItem } });

    let result: any;
    facade.selectedEstimateItem$.subscribe((item) => (result = item));

    expect(result).toEqual(selectedItem);
    expect(result.id).toBe('42');
  });

  it('should expose error$ that emits error from store state when an error exists', () => {
    const mockError = { message: 'something went wrong', type: 'select' } as any;
    mockStore.setState({ estimateItems: { ...initialEstimateItemsState, error: mockError } });

    let result: any;
    facade.error$.subscribe((err) => (result = err));

    expect(result).toEqual(mockError);
  });

  it('should expose error$ that emits undefined when no error in state', () => {
    let result: any = 'not-set';
    facade.error$.subscribe((err) => (result = err));

    expect(result).toBeUndefined();
  });
});
