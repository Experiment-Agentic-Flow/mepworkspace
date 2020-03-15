//TODO: VJ Modified lots of methods. Need to write test cases
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { EstimateItemsEffects } from './estimate-items.effects';
import { EstimateItemsFacade } from './estimate-items.facade';
import { EstimateItemsState } from './estimate-items.reducer';

interface TestSchema {
  estimateItems: EstimateItemsState;
}

describe('EstimateItemsFacade', () => {
  let facade: EstimateItemsFacade;
  let store: Store<TestSchema>;
  let createEstimateItems;

  beforeEach(() => {
   
  });
});
