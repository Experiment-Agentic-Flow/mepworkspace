import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { Observable } from 'rxjs';

import * as AssembliesActions from './assemblies.actions';
import { AssembliesEffects } from './assemblies.effects';

describe('AssembliesEffects', () => {
  let actions: Observable<Action>;
  let effects: AssembliesEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [AssembliesEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(AssembliesEffects);
  });

  
});
