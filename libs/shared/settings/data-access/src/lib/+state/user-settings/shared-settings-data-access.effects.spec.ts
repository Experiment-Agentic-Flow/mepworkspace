import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { SharedSettingsDataAccessEffects } from './shared-settings-data-access.effects';
import * as SharedSettingsDataAccessActions from './shared-settings-data-access.actions';

describe('SharedSettingsDataAccessEffects', () => {
  let actions: Observable<any>;
  let effects: SharedSettingsDataAccessEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        SharedSettingsDataAccessEffects,
        DataPersistence,
        provideMockActions(() => actions),
        provideMockStore(),
      ],
    });

    effects = TestBed.get(SharedSettingsDataAccessEffects);
  });

  describe('loadSharedSettingsDataAccess$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: SharedSettingsDataAccessActions.loadSharedSettingsDataAccess() });

      const expected = hot('-a-|', {
        a: SharedSettingsDataAccessActions.loadSharedSettingsDataAccessSuccess({ sharedSettingsDataAccess: [] }),
      });

      expect(effects.loadSharedSettingsDataAccess$).toBeObservable(expected);
    });
  });
});
