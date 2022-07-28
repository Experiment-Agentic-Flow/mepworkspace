import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';
import { Observable } from 'rxjs';

import * as AutomaticFittingsActions from './automatic-fittings.actions';
import { AutomaticFittingsEffects } from './automatic-fittings.effects';

describe('AutomaticFittingsEffects', () => {
  let actions: Observable<Action>;
  let effects: AutomaticFittingsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [AutomaticFittingsEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(AutomaticFittingsEffects);
  });
});
