import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';

import { Observable, of, throwError } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { cold, hot } from 'jasmine-marbles';

import { SharedSettingsEffects } from './user-settings.effects';
import * as UserSettingsActions from './user-settings.actions';
import { UserSettingsService } from '../services/user-settings.service';
import { StateService } from '../application-services/state.service';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared-estimating-canvas-user-settings-model';
describe('SharedUserSettingsDataAccessEffects', () => {
  let actions$: Observable<any>;
  let effects: SharedSettingsEffects;
  const userSettingsServiceStub = {
    getUserAppAndCustomerData() {},
    saveUserAppAndCustomerData() {},
  };
  const toastServiceStub: ToastService = <any>{
    error(): any {},
    success(): any {},
  };
  const transLocoServiceStub: TranslocoService = <any>{
    translate(): any {},
  };
  const defaultKeybindings = {
    [KEY_BINDING_ACTION.pan]: 'p',
    [KEY_BINDING_ACTION.select]: 's',
    [KEY_BINDING_ACTION.count]: 'c',
    [KEY_BINDING_ACTION.length]: 'l',
    [KEY_BINDING_ACTION.polygon]: 'a',
    [KEY_BINDING_ACTION.search]: 'f',
    [KEY_BINDING_ACTION.disconnect]: 'g',
    [KEY_BINDING_ACTION.uncount]: 'shift',
    [KEY_BINDING_ACTION.polar]: 'ctrl',
    [KEY_BINDING_ACTION.undo]: 'esc',
    [KEY_BINDING_ACTION.copy]: 'ctrl+c',
    [KEY_BINDING_ACTION.paste]: '',
    [KEY_BINDING_ACTION.fitToWindow]: 'ctrl+0',
  };
  const stateServiceStub = {
    defaultKeyboardShortcuts$: of(defaultKeybindings),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        SharedSettingsEffects,
        DataPersistence,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: UserSettingsService, useFactory: () => userSettingsServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TranslocoService, useFactory: () => transLocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });

    effects = TestBed.get(SharedSettingsEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(SharedSettingsEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadUserSettings$', () => {
    it('should return a LoadUserSettingsSuccess action with the payload result from the service', () => {
      actions$ = of(UserSettingsActions.LoadUserSettings());

      const userSettingsService = TestBed.inject(UserSettingsService);
      const toReturnData = <any>{
        canvasSettings: {
          verticalLength: '',
          adderValue: 0,
          showOnCanvas: true,
        },
        keyboardShortcuts: defaultKeybindings,
      };
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.defaultKeyboardShortcuts$ = of(defaultKeybindings);

      const serviceSpy = spyOn(userSettingsService, 'getUserAppAndCustomerData').and.returnValue(of(toReturnData));

      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      let resultData: any = null;
      subject.loadUserSettings$.subscribe((d) => {
        resultData = d;
      });

      expect(resultData).toEqual(
        UserSettingsActions.LoadUserSettingsSuccess({
          payload: toReturnData.value,
          defaultKeyboardShortcuts: defaultKeybindings,
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return a LoadUserSettingsSuccess action when RequestLoadUserSettings triggered', () => {
      actions$ = of(new UserSettingsActions.RequestLoadUserSettings());

      const userSettingsService = TestBed.inject(UserSettingsService);
      const toReturnData = <any>{
        canvasSettings: {
          verticalLength: '',
          adderValue: 0,
          showOnCanvas: true,
        },
        keyboardShortcuts: defaultKeybindings,
      };
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.defaultKeyboardShortcuts$ = of(defaultKeybindings);
      const serviceSpy = spyOn(userSettingsService, 'getUserAppAndCustomerData').and.returnValue(of(toReturnData));

      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      let resultData: any = null;
      subject.loadUserSettings$.subscribe((d) => {
        resultData = d;
      });

      expect(resultData).toEqual(
        UserSettingsActions.LoadUserSettingsSuccess({
          payload: toReturnData.value,
          defaultKeyboardShortcuts: defaultKeybindings,
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return a LoadUserSettingsSuccess with null action when RequestLoadUserSettings triggered ', () => {
      actions$ = of(new UserSettingsActions.RequestLoadUserSettings());
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.defaultKeyboardShortcuts$ = of(defaultKeybindings);
      const userSettingsService = TestBed.inject(UserSettingsService);

      const serviceSpy = spyOn(userSettingsService, 'getUserAppAndCustomerData').and.returnValue(of(null));

      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      let resultData: any = null;
      subject.loadUserSettings$.subscribe((d) => {
        resultData = d;
      });

      expect(resultData).toEqual(
        UserSettingsActions.LoadUserSettingsSuccess({
          payload: undefined,
          defaultKeyboardShortcuts: defaultKeybindings,
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a LoadUserSettingsFailure when an error happens', () => {
      actions$ = hot('a', { a: UserSettingsActions.LoadUserSettings() });
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.defaultKeyboardShortcuts$ = of(defaultKeybindings);

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error happened!';
      spyOn(userSettingsService, 'getUserAppAndCustomerData').and.returnValue(cold('#', {}, error));
      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      expect(subject.loadUserSettings$).toBeObservable(
        hot('a', {
          a: UserSettingsActions.LoadUserSettingsFailure({ error, defaultKeyboardShortcuts: defaultKeybindings }),
        })
      );
    });
  });

  describe('saveUserSettings$', () => {
    const userAppData = <any>{
      canvasSettings: {
        verticalLength: '',
        adderValue: 0,
        showOnCanvas: true,
        polarSettings: {
          polarCountEnabled: true,
          angleInterval: 45,
        },
      },
    };

    it('should return a SaveUserSettings action with a SaveSettings payload', () => {
      const userSettingsService = TestBed.inject(UserSettingsService);
      actions$ = hot('a', { a: UserSettingsActions.SaveUserSettings({ payload: userAppData }) });
      const serviceSpy = spyOn(userSettingsService, 'saveUserAppAndCustomerData').and.returnValues(
        <any>of(userAppData)
      );

      effects = TestBed.inject(SharedSettingsEffects);
      expect(effects.saveUserSettings$).toBeObservable(
        hot('a', {
          a: UserSettingsActions.SaveUserSettingsSuccess({
            payload: userAppData.value,
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', () => {
      actions$ = hot('a', { a: UserSettingsActions.SaveUserSettings({ payload: userAppData }) });
      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error!';
      spyOn(userSettingsService, 'saveUserAppAndCustomerData').and.returnValue(cold('#', {}, { payload: error }));
      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      expect(subject.saveUserSettings$).toBeObservable(
        hot('a', {
          a: UserSettingsActions.SaveUserSettingsFailure({
            payload: error,
          }),
        })
      );
    });
  });
});
