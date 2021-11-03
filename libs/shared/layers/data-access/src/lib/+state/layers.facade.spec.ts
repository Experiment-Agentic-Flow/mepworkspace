import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { LayersEffects } from './layers.effects';
import { LayersFacade } from './layers.facade';

import * as LayersSelectors from './layers.selectors';
import * as LayersActions from './layers.actions';
import { LAYERS_FEATURE_KEY, LayersState, initialState, reducer, LayersPartialState } from './layers.reducer';
import { LayerTreeResponse } from '../models/layerTreeResponse';
import { LayerMetadata, LayerNode } from '../models/layerNode';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

interface TestSchema {
  layers: LayersState;
}

describe('LayersFacade', () => {
  let facade: LayersFacade;
  const initialState: LayersState = {
    customerForestId: "customer_forest",
    estimateTreeId: "customer_tree",
    currentTree: <LayerTreeResponse>{
      forestId: "f-id",
      name: "tree-name"
    },
    layers: <LayerNode[]>[
      <LayerNode>{
        forestId: "f-id",
        treeId: "t-id",
        nodeName: "node-1",
        metadata: <LayerMetadata>{
          styleReferenceId: "style-ref-id"
        }
      }
    ],
    treeLoaded: true,
    nodesLoaded: true,
    createLayerPopupVisible: false,
    isLayerSaveInProgress: false,
    manageLayersVisible: false,
    isLayerDeleteInProgress: false,
    selectedLayerId: null
  };
  let store: MockStore<LayersPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LayersFacade, provideMockStore({ initialState })],
    });

    store = TestBed.inject(Store) as MockStore<LayersPartialState>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(LayersFacade);
    expect(subject).toBeTruthy();
  });

  describe('createLayer', () => {
    it('should dispatch a addLayerNode action with layer & style id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.createLayer('layer-name', 'style-id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.addLayerNode({ layerName: 'layer-name', styleId: 'style-id' }));
    });
  });

  describe('toggleCreateLayerDialog ', () => {
    it('should dispatch a toggleCreateLayerDialog action with layer & style id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.toggleCreateLayerDialog(false);

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.toggleCreateLayerDialog({ state: false }));
    });
  });

  describe('toggleManageLayerSlider  ', () => {
    it('should dispatch a toggleManageLayerSlider  action with layer & style id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.toggleManageLayerSlider(false);

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.toggleManageLayerSlider({ state: false }));
    });
  });

  describe('setSelectedLayer  ', () => {
    it('should dispatch a setSelectedLayer action with layer id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(LayersFacade);
      const layerId = 'layer-id-1';

      subject.setSelectedLayer(layerId);

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.setSelectedLayer({ layerId }));
    });
  });

  describe('clearSelectedLayer  ', () => {
    it('should dispatch a clearSelectedLayer action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.clearSelectedLayer();

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.clearSelectelayer());
    });
  });

  describe('deleteLayer  ', () => {
    it('should dispatch a deleteLayer action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.deleteLayer();

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.deleteLayer());
    });
  });

});
