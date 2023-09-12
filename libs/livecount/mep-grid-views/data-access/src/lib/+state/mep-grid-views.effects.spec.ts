import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of, throwError } from 'rxjs';

import * as MepGridViewsActions from './mep-grid-views.actions';
import { MepGridViewsEffects } from './mep-grid-views.effects';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import {
  ApplicationSettingsGroup,
  ApplicationSettingsGroupConfig,
  ApplicationSettingsGroupService,
} from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { HttpClientModule } from '@angular/common/http';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';

const applicationSettingsGroupConfig: ApplicationSettingsGroupConfig = <any>{
  applicationSettingsURI: 'https://dev-applicationSettingsTest',
};

describe('MepGridViewsEffects', () => {
  let actions$: Observable<any>;
  let effects: MepGridViewsEffects;
  let applicationSettingsGroupServiceStub: ApplicationSettingsGroupService;
  let toastServiceStub = <any>{
    success() {},
  };

  let translocoServiceStub = <any>{
    translate() {},
  };

  beforeEach(() => {
    applicationSettingsGroupServiceStub = MockService(ApplicationSettingsGroupService);
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [
        MepGridViewsEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: ApplicationSettingsGroupConfig, useFactory: () => applicationSettingsGroupConfig },
        { provide: ApplicationSettingsGroupService, useFactory: () => applicationSettingsGroupServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    });

    effects = TestBed.inject(MepGridViewsEffects);
  });

  describe('getAllMepGridViews$', () => {
    it('should return getAllMepGridViewsSuccess action on success', () => {
      const applicationSettingsGroupServiceStub = TestBed.inject(ApplicationSettingsGroupService);
      const groupKey = 'testGroupKey';
      const data: ApplicationSettingsGroup[] = [{ id: '1', settingName: 'test', value: { gridConfig: {} } }];
      const views: View[] = data.map((group) => effects.settingsGroupToView(group));
      const completion = MepGridViewsActions.getAllMepGridViewsSuccess({ views });

      spyOn(applicationSettingsGroupServiceStub, 'getAllApplicationSettingsGroups').and.returnValue(of(data));

      actions$ = hot('-a-|', { a: MepGridViewsActions.getAllMepGridViews({ groupKey }) });

      const expected = hot('-a-|', {
        a: completion,
      });
      expect(effects.getAllMepGridViews$).toBeObservable(expected);
    });

    it('should return getAllMepGridViewsFailure action on error', () => {
      const error = new Error('Error');
      const action = MepGridViewsActions.getAllMepGridViews({ groupKey: 'key' });
      const completion = MepGridViewsActions.getAllMepGridViewsFailure({ error });
      actions$ = hot('-a|-', { a: action });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      spyOn(serviceStub, 'getAllApplicationSettingsGroups').and.returnValue(throwError('Error'));
      effects.getAllMepGridViews$.subscribe((data) => {
        expect(data.type).toEqual(completion.type);
      });
    });
  });
  describe('saveMepGridView$', () => {
    const groupKey = 'testGroupKey';
    const view: View = { id: '1', name: 'test', gridConfig: {} };
    const settingsGroup: ApplicationSettingsGroup = { id: '1', settingName: 'test', value: { gridConfig: {} } };
    const toastMessage = 'test message';

    describe('when saveApplicationSettingsGroup succeeds', () => {
      beforeEach(() => {
        spyOn(applicationSettingsGroupServiceStub, 'saveApplicationSettingsGroup').and.returnValue(of(settingsGroup));
        spyOn(translocoServiceStub, 'translate').and.returnValue(toastMessage);
        spyOn(toastServiceStub, 'success');
      });

      it('should return saveMepGridViewSuccess action', () => {
        const action = MepGridViewsActions.saveMepGridView({ groupKey, view, showToast: true });
        const completion = MepGridViewsActions.saveMepGridViewSuccess({
          view: effects.settingsGroupToView(settingsGroup),
        });

        actions$ = hot('-a-|', { a: action });
        const expected = hot('-b-|', { b: completion });

        expect(effects.saveMepGridView$).toBeObservable(expected);
      });

      it('should show toast message if showToast is true', () => {
        const action = MepGridViewsActions.saveMepGridView({ groupKey, view, showToast: true });

        actions$ = hot('-a-|', { a: action });
        effects.saveMepGridView$.subscribe(() => {
          expect(toastServiceStub.success).toHaveBeenCalledWith(toastMessage);
        });
      });

      it('should not show toast message if showToast is false', () => {
        const action = MepGridViewsActions.saveMepGridView({ groupKey, view, showToast: false });

        actions$ = hot('-a-|', { a: action });
        effects.saveMepGridView$.subscribe(() => {
          expect(toastServiceStub.success).not.toHaveBeenCalled();
        });
      });
    });

    describe('when saveApplicationSettingsGroup fails', () => {
      it('should return saveMepGridViewFailure action', () => {
        const error = new Error('Error');
        const action = MepGridViewsActions.saveMepGridView({ groupKey, view, showToast: true });
        const completion = MepGridViewsActions.saveMepGridViewFailure({ error });
        spyOn(applicationSettingsGroupServiceStub, 'saveApplicationSettingsGroup').and.returnValue(throwError(error));
        actions$ = hot('-a-|', { a: action });
        const expected = hot('-b-|', { b: completion });

        expect(effects.saveMepGridView$).toBeObservable(expected);
      });
    });
  });
  describe('getMepGridViewById$', () => {
    it('should return getMepGridViewByIdSuccess action on success', () => {
      const id = '1';
      const groupKey = 'testGroupKey';
      const data: ApplicationSettingsGroup = { id: '1', settingName: 'test', value: { gridConfig: {} } };
      const completion = MepGridViewsActions.getMepGridViewByIdSuccess({
        view: { id: '1', name: 'test', gridConfig: {} },
      });
      spyOn(applicationSettingsGroupServiceStub, 'getApplicationSettingById').and.returnValue(of(data));
      actions$ = hot('-a-|', { a: MepGridViewsActions.getMepGridViewById({ id, groupKey }) });

      const expected = hot('-a-|', {
        a: completion,
      });
      expect(effects.getMepGridViewById$).toBeObservable(expected);
    });

    it('should return getMepGridViewByIdFailure action on error', () => {
      const error = new Error('Error');
      const id = '1';
      const groupKey = 'testGroupKey';
      const action = MepGridViewsActions.getMepGridViewById({ id, groupKey });
      const completion = MepGridViewsActions.getMepGridViewByIdFailure({ error });
      actions$ = hot('-a|-', { a: action });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      spyOn(serviceStub, 'getApplicationSettingById').and.returnValue(throwError('Error'));
      effects.getMepGridViewById$.subscribe((data) => {
        expect(data.type).toEqual(completion.type);
      });
    });
  });
  describe('updateMepGridView$', () => {
    const groupKey = 'testGroupKey';
    const id = '1';
    const propertyPath = 'testPropertyPath';
    const value = 'testValue';

    it('should return updateMepGridViewSuccess action when updateApplicationSettingById succeeds', () => {
      const data: ApplicationSettingsGroup = { id: '1', settingName: 'test', value: { gridConfig: {} } };
      const view: View = { id: '1', name: 'test', gridConfig: {} };
      const action = MepGridViewsActions.updateMepGridView({ groupKey, id, propertyPath, value });
      const completion = MepGridViewsActions.updateMepGridViewSuccess({ view });
      spyOn(applicationSettingsGroupServiceStub, 'updateApplicationSettingById').and.returnValue(of(data));
      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });
      expect(effects.updateMepGridView$).toBeObservable(expected);
    });

    it('should return updateMepGridViewFailure action when updateApplicationSettingById fails', () => {
      const error = new Error('Error');
      const action = MepGridViewsActions.updateMepGridView({ groupKey, id, propertyPath, value });
      const completion = MepGridViewsActions.updateMepGridViewFailure({ error });
      spyOn(applicationSettingsGroupServiceStub, 'updateApplicationSettingById').and.returnValue(throwError(error));
      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });
      expect(effects.updateMepGridView$).toBeObservable(expected);
    });
  });
  describe('deleteMepGridView$', () => {
    const groupKey = 'testGroupKey';
    const id = '1';

    it('should return deleteMepGridViewSuccess action when deleteApplicationSettingById succeeds', () => {
      const action = MepGridViewsActions.deleteMepGridView({ groupKey, id });
      const completion = MepGridViewsActions.deleteMepGridViewSuccess({ isDeleted: true });

      actions$ = hot('-a-|', { a: action });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      spyOn(serviceStub, 'deleteApplicationSettingById').and.returnValue(of(true));

      const expected = hot('-b-|', { b: completion });
      expect(effects.deleteMepGridView$).toBeObservable(expected);
    });

    it('should return deleteMepGridViewFailure action when deleteApplicationSettingById fails', () => {
      const error = new Error('Error');
      const action = MepGridViewsActions.deleteMepGridView({ groupKey, id });
      const completion = MepGridViewsActions.deleteMepGridViewFailure({ error });

      actions$ = hot('-a-|', { a: action });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      spyOn(serviceStub, 'deleteApplicationSettingById').and.returnValue(throwError(error));

      const expected = hot('-b-|', { b: completion });
      expect(effects.deleteMepGridView$).toBeObservable(expected);
    });
  });
  describe('checkIsApplicationSettingsGroupExists$', () => {
    it('should return checkIsApplicationSettingsGroupExistsSuccess action with true value on success', () => {
      const groupKey = 'testGroupKey';
      const action = MepGridViewsActions.checkIsApplicationSettingsGroupExists({ groupKey });
      const completion = MepGridViewsActions.checkIsApplicationSettingsGroupExistsSuccess({ isExists: true });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      spyOn(serviceStub, 'isApplicationSettingsGroupExists').and.returnValue(of(true));
      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });

      expect(effects.checkIsApplicationSettingsGroupExists$).toBeObservable(expected);
    });

    it('should return checkIsApplicationSettingsGroupExistsSuccess action with false value on success', () => {
      const groupKey = 'testGroupKey';
      const action = MepGridViewsActions.checkIsApplicationSettingsGroupExists({ groupKey });
      const completion = MepGridViewsActions.checkIsApplicationSettingsGroupExistsSuccess({ isExists: false });

      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      spyOn(serviceStub, 'isApplicationSettingsGroupExists').and.returnValue(of(false));

      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });

      expect(effects.checkIsApplicationSettingsGroupExists$).toBeObservable(expected);
    });

    it('should return checkIsApplicationSettingsGroupExistsFailure action on error', () => {
      const groupKey = 'testGroupKey';
      const action = MepGridViewsActions.checkIsApplicationSettingsGroupExists({ groupKey });
      const error = new Error('Error');
      const completion = MepGridViewsActions.checkIsApplicationSettingsGroupExistsFailure({ error });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      spyOn(serviceStub, 'isApplicationSettingsGroupExists').and.returnValue(throwError(error));

      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });

      expect(effects.checkIsApplicationSettingsGroupExists$).toBeObservable(expected);
    });
  });
});
