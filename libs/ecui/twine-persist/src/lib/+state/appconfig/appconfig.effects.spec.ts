import { TestBed } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';

import { AppconfigEffects } from './appconfig.effects';

describe('AppconfigEffects', () => {
  const actions: Observable<any> = <any>{};
  let effects: AppconfigEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [AppconfigEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.inject(AppconfigEffects);
  });
});
