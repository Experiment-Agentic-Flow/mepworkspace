import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';
//TODO: VJ Modified lots of methods. Need to write test cases
import { EstimatesEffects } from './estimates.effects';
import { EstimatesFacade } from './estimates.facade';

import { estimatesQuery } from './estimates.selectors';
import { LoadEstimates, EstimatesLoaded } from './estimates.actions';
import { EstimatesState } from './estimates.reducer';

interface TestSchema {
  estimates: EstimatesState;
}

describe('EstimatesFacade', () => {
 
});
