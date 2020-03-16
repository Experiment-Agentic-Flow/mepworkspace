//TODO: VJ Modified lots of methods. Need to write test cases
import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';

import { EstimateItemsEffects } from './estimate-items.effects';

describe('EstimateItemsEffects', () => {
  let actions: Observable<any>;
  let effects: EstimateItemsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [EstimateItemsEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(EstimateItemsEffects);
  });

  describe('loadEstimateItems$', () => {
   
  });
});
