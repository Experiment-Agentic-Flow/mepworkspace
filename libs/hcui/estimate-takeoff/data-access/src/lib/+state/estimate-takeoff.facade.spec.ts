import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { EstimateTakeoffEffects } from './estimate-takeoff.effects';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { estimatesTakeoffReducer, EstimateTakeoffState, ESTIMATETAKEOFF_FEATURE_KEY, } from './estimate-takeoff.reducer';
import { provideMockStore } from '@ngrx/store/testing';

interface TestSchema {
  estimateTakeoff: EstimateTakeoffState;
}

describe('EstimateTakeoffFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EstimateTakeoffFacade,
        provideMockStore()
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(EstimateTakeoffFacade);
    expect(subject).toBeTruthy();
  });


});
