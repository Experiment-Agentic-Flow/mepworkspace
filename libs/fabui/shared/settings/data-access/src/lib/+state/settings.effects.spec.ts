import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { ReplaySubject, of, throwError } from 'rxjs';
import { take } from 'rxjs/operators';
import { SettingsService } from '../services/settings.service';
import * as SettingsActions from './settings.actions';
import { SettingsEffects } from './settings.effects';

describe('SettingsEffects', () => {
  let actions$: ReplaySubject<Action>;
  let effects: SettingsEffects;
  let settingsService: { getSettings: jest.Mock };

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);
    settingsService = {
      getSettings: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        SettingsEffects,
        provideMockActions(() => actions$),
        { provide: SettingsService, useValue: settingsService },
      ],
    });

    effects = TestBed.inject(SettingsEffects);
  });

  it('should dispatch getSettingsSuccess', (done) => {
    const response = { workshops: ['Fabrication Bay A'] };
    settingsService.getSettings.mockReturnValue(of(response));

    effects.getSettings$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(
        SettingsActions.getSettingsSuccess({
          workshops: response.workshops ?? [],
          response,
        })
      );
      done();
    });

    actions$.next(SettingsActions.getSettings());
  });

  it('should default workshops to empty array when response has no workshops', (done) => {
    const response = {} as any;
    settingsService.getSettings.mockReturnValue(of(response));

    effects.getSettings$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(
        SettingsActions.getSettingsSuccess({
          workshops: [],
          response,
        })
      );
      done();
    });

    actions$.next(SettingsActions.getSettings());
  });

  it('should dispatch getSettingsFailure on error', (done) => {
    const error = { status: 500 };
    settingsService.getSettings.mockReturnValue(throwError(() => error));

    effects.getSettings$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(SettingsActions.getSettingsFailure({ error }));
      done();
    });

    actions$.next(SettingsActions.getSettings());
  });
});
