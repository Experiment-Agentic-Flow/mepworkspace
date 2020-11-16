import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';

import { EstimateTakeoffEffects } from './estimate-takeoff.effects';


describe('EstimateTakeoffEffects', () => {
  let actions: Observable<any>;
  let effects: EstimateTakeoffEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [EstimateTakeoffEffects, DataPersistence, provideMockActions(() => actions), provideMockStore()]
    });

    effects = TestBed.get(EstimateTakeoffEffects);
  });
});
