import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { SharedSettingsEffects } from './shared-settings.effects';
import * as SharedSettingsActions from './shared-settings.actions';

describe('SharedSettingsDataAccessEffects', () => {
  let actions: Observable<any>;
  let effects: SharedSettingsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        SharedSettingsEffects,
        DataPersistence,
        provideMockActions(() => actions),
        provideMockStore(),
      ],
    });

    effects = TestBed.get(SharedSettingsEffects);
  });

});
