import { TestBed } from '@angular/core/testing';
import { Workshop } from '@hcworkspace/fabui/shared/settings';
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
  let settingsService: {
    getWorkshops: jest.Mock;
    createWorkshop: jest.Mock;
    updateWorkshop: jest.Mock;
    patchWorkshopName: jest.Mock;
    deleteWorkshop: jest.Mock;
  };

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);
    settingsService = {
      getWorkshops: jest.fn(),
      createWorkshop: jest.fn(),
      updateWorkshop: jest.fn(),
      patchWorkshopName: jest.fn(),
      deleteWorkshop: jest.fn(),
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

  it('should dispatch getWorkshopsSuccess', (done) => {
    const workshops: Workshop[] = [{ id: '1', name: 'Fabrication Bay A' }];
    settingsService.getWorkshops.mockReturnValue(of(workshops));

    effects.getWorkshops$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(
        SettingsActions.getWorkshopsSuccess({
          workshops,
        })
      );
      done();
    });

    actions$.next(SettingsActions.getWorkshops({}));
  });

  it('should default workshops to empty array when response has no workshops', (done) => {
    settingsService.getWorkshops.mockReturnValue(of(undefined));

    effects.getWorkshops$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(
        SettingsActions.getWorkshopsSuccess({
          workshops: [],
        })
      );
      done();
    });

    actions$.next(SettingsActions.getWorkshops({}));
  });

  it('should dispatch getWorkshopsFailure on error', (done) => {
    const error = { status: 500 };
    settingsService.getWorkshops.mockReturnValue(throwError(() => error));

    effects.getWorkshops$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(SettingsActions.getWorkshopsFailure({ error }));
      done();
    });

    actions$.next(SettingsActions.getWorkshops({}));
  });

  it('should dispatch createWorkshopSuccess', (done) => {
    const workshop: Workshop = { id: '1', name: 'Fabrication Bay A' };
    settingsService.createWorkshop.mockReturnValue(of(workshop));

    effects.createWorkshop$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(SettingsActions.createWorkshopSuccess({ workshop }));
      done();
    });

    actions$.next(SettingsActions.createWorkshop({ workshop: { name: 'Fabrication Bay A' } }));
  });

  it('should dispatch createWorkshopFailure on error', (done) => {
    const error = { status: 500 };
    settingsService.createWorkshop.mockReturnValue(throwError(() => error));

    effects.createWorkshop$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(SettingsActions.createWorkshopFailure({ error, isConflict: false }));
      done();
    });

    actions$.next(SettingsActions.createWorkshop({ workshop: { name: 'Fabrication Bay A' } }));
  });

  it('should dispatch createWorkshopFailure with conflict when error status is 409', (done) => {
    const error = { status: 409 };
    settingsService.createWorkshop.mockReturnValue(throwError(() => error));

    effects.createWorkshop$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(SettingsActions.createWorkshopFailure({ error, isConflict: true }));
      done();
    });

    actions$.next(SettingsActions.createWorkshop({ workshop: { name: 'Fabrication Bay A' } }));
  });

  it('should dispatch updateWorkshopSuccess', (done) => {
    const workshop: Workshop = { id: '1', name: 'Fabrication Bay B' };
    settingsService.updateWorkshop.mockReturnValue(of(workshop));

    effects.updateWorkshop$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(SettingsActions.updateWorkshopSuccess({ workshop }));
      done();
    });

    actions$.next(SettingsActions.updateWorkshop({ id: '1', workshop: { name: 'Fabrication Bay B' } }));
  });

  it('should dispatch updateWorkshopFailure on error', (done) => {
    const error = { status: 500 };
    settingsService.updateWorkshop.mockReturnValue(throwError(() => error));

    effects.updateWorkshop$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(SettingsActions.updateWorkshopFailure({ error, isConflict: false }));
      done();
    });

    actions$.next(SettingsActions.updateWorkshop({ id: '1', workshop: { name: 'Fabrication Bay B' } }));
  });

  it('should dispatch updateWorkshopFailure with conflict when error status is 409', (done) => {
    const error = { status: 409 };
    settingsService.updateWorkshop.mockReturnValue(throwError(() => error));

    effects.updateWorkshop$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(SettingsActions.updateWorkshopFailure({ error, isConflict: true }));
      done();
    });

    actions$.next(SettingsActions.updateWorkshop({ id: '1', workshop: { name: 'Fabrication Bay B' } }));
  });

  it('should dispatch patchWorkshopNameSuccess', (done) => {
    const workshop: Workshop = { id: '1', name: 'Fabrication Bay C' };
    settingsService.patchWorkshopName.mockReturnValue(of(workshop));

    effects.patchWorkshopName$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(SettingsActions.patchWorkshopNameSuccess({ workshop }));
      done();
    });

    actions$.next(SettingsActions.patchWorkshopName({ id: '1', name: 'Fabrication Bay C' }));
  });

  it('should dispatch patchWorkshopNameFailure on error', (done) => {
    const error = { status: 500 };
    settingsService.patchWorkshopName.mockReturnValue(throwError(() => error));

    effects.patchWorkshopName$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(SettingsActions.patchWorkshopNameFailure({ error, isConflict: false }));
      done();
    });

    actions$.next(SettingsActions.patchWorkshopName({ id: '1', name: 'Fabrication Bay C' }));
  });

  it('should dispatch patchWorkshopNameFailure with conflict when error status is 409', (done) => {
    const error = { status: 409 };
    settingsService.patchWorkshopName.mockReturnValue(throwError(() => error));

    effects.patchWorkshopName$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(SettingsActions.patchWorkshopNameFailure({ error, isConflict: true }));
      done();
    });

    actions$.next(SettingsActions.patchWorkshopName({ id: '1', name: 'Fabrication Bay C' }));
  });

  it('should dispatch deleteWorkshopSuccess', (done) => {
    settingsService.deleteWorkshop.mockReturnValue(of(void 0));

    effects.deleteWorkshop$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(SettingsActions.deleteWorkshopSuccess({ id: '1' }));
      done();
    });

    actions$.next(SettingsActions.deleteWorkshop({ id: '1' }));
  });

  it('should dispatch deleteWorkshopFailure on error', (done) => {
    const error = { status: 500 };
    settingsService.deleteWorkshop.mockReturnValue(throwError(() => error));

    effects.deleteWorkshop$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(SettingsActions.deleteWorkshopFailure({ error }));
      done();
    });

    actions$.next(SettingsActions.deleteWorkshop({ id: '1' }));
  });
});
