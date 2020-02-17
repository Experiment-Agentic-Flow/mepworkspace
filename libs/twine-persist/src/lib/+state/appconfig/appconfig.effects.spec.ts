import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { AppconfigEffects } from './appconfig.effects';
import { LoadAppconfig, AppconfigLoaded } from './appconfig.actions';

describe('AppconfigEffects', () => {
  let actions: Observable<any>;
  let effects: AppconfigEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [AppconfigEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(AppconfigEffects);
  });
});
