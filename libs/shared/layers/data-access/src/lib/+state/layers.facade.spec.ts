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
    nodesLoaded: true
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
});
