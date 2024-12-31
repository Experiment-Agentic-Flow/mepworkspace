import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of, throwError } from 'rxjs';

import * as MepGridViewsActions from './mep-grid-views.actions';
import { MepGridViewsEffects } from './mep-grid-views.effects';
import {
  ApplicationSettingsGroup,
  ApplicationSettingsGroupService,
} from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { HttpClientModule } from '@angular/common/http';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { Store } from '@ngrx/store';

describe('MepGridViewsEffects', () => {
  let actions$: Observable<any>;
  let effects: MepGridViewsEffects;
  let applicationSettingsGroupServiceStub: ApplicationSettingsGroupService;
  let sessionStorageService: jest.Mocked<SessionStorageService>;
  const storeSelectSpy = jest.fn();
  const storeSpy: Partial<Store> = {
    select: storeSelectSpy
  }

  beforeEach(() => {
    const sessionStorageSpy = {
      'get': jest.fn(),
      'set': jest.fn()
    };
    applicationSettingsGroupServiceStub = MockService(ApplicationSettingsGroupService);
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [
        MepGridViewsEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: ApplicationSettingsGroupService, useFactory: () => applicationSettingsGroupServiceStub },
        { provide: SessionStorageService, useValue: sessionStorageSpy },
        { provide: Store, useValue: storeSpy }
      ],
    });

    effects = TestBed.inject(MepGridViewsEffects);
    sessionStorageService = TestBed.inject(SessionStorageService) as jest.Mocked<SessionStorageService>;
    storeSelectSpy.mockClear();
    storeSelectSpy.mockReturnValue(of());
  });

  describe('getAllMepGridViews$', () => {
    it('should return getAllMepGridViewsSuccess action on success', () => {
      const applicationSettingsGroupServiceStub = TestBed.inject(ApplicationSettingsGroupService);
      const groupKey = 'testGroupKey';
      const data: ApplicationSettingsGroup[] = [{ id: '1', settingName: 'test', value: { gridConfig: {} } }];
      const views: View[] = data.map((group) => effects.settingsGroupToView(group));
      const completion = MepGridViewsActions.getAllMepGridViewsSuccess({ views });

      jest.spyOn(applicationSettingsGroupServiceStub, 'getAllApplicationSettingsGroups').mockReturnValue(of(data));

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
      jest.spyOn(serviceStub, 'getAllApplicationSettingsGroups').mockReturnValue(throwError('Error'));
      effects.getAllMepGridViews$.subscribe((data) => {
        expect(data.type).toEqual(completion.type);
      });
    });
  });
  describe('saveMepGridView$', () => {
    const groupKey = 'testGroupKey';
    const view: View = { id: '1', name: 'test', gridConfig: {} };
    const settingsGroup: ApplicationSettingsGroup = {
      id: '1',
      settingName: 'test',
      value: { gridConfig: {}, isDefaultView: false },
    };

    describe('when saveApplicationSettingsGroup succeeds', () => {
      beforeEach(() => {
        jest.spyOn(applicationSettingsGroupServiceStub, 'saveApplicationSettingsGroup').mockReturnValue(of(settingsGroup));
      });

      it('should return saveMepGridViewSuccess action', () => {
        const action = MepGridViewsActions.saveMepGridView({ groupKey, view });
        const completion = MepGridViewsActions.saveMepGridViewSuccess({
          view: effects.settingsGroupToView(settingsGroup),
        });

        actions$ = hot('-a-|', { a: action });
        const expected = hot('-b-|', { b: completion });

        expect(effects.saveMepGridView$).toBeObservable(expected);
      });
    });

    describe('when saveApplicationSettingsGroup fails', () => {
      it('should return saveMepGridViewFailure action', () => {
        const error = new Error('Error');
        const action = MepGridViewsActions.saveMepGridView({ groupKey, view });
        const completion = MepGridViewsActions.saveMepGridViewFailure({ error });
        jest.spyOn(applicationSettingsGroupServiceStub, 'saveApplicationSettingsGroup').mockReturnValue(throwError(error));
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
      const hiddenColumnsInfo = ['origin'];

      const data: ApplicationSettingsGroup = {
        id: '1',
        settingName: 'test',
        value: { gridConfig: {}, isDefaultView: false, hiddenColumnsInfo },
      };
      const completion = MepGridViewsActions.getMepGridViewByIdSuccess({
        view: { id: '1', name: 'test', gridConfig: {}, isDefaultView: false, hiddenColumnsInfo },
      });
      jest.spyOn(applicationSettingsGroupServiceStub, 'getApplicationSettingById').mockReturnValue(of(data));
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
      jest.spyOn(serviceStub, 'getApplicationSettingById').mockReturnValue(throwError('Error'));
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
      const hiddenColumnsInfo = ['origin'];

      const data: ApplicationSettingsGroup = {
        id: '1',
        settingName: 'test',
        value: { gridConfig: {}, isDefaultView: false, hiddenColumnsInfo },
      };
      const view: View = { id: '1', name: 'test', gridConfig: {}, isDefaultView: false, hiddenColumnsInfo };
      const action = MepGridViewsActions.updateMepGridView({ groupKey, id, propertyPath, value });
      const completion = MepGridViewsActions.updateMepGridViewSuccess({ view });
      jest.spyOn(applicationSettingsGroupServiceStub, 'updateApplicationSettingById').mockReturnValue(of(data));
      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });
      expect(effects.updateMepGridView$).toBeObservable(expected);
    });

    it('should return updateMepGridViewFailure action when updateApplicationSettingById fails', () => {
      const error = new Error('Error');
      const action = MepGridViewsActions.updateMepGridView({ groupKey, id, propertyPath, value });
      const completion = MepGridViewsActions.updateMepGridViewFailure({ error });
      jest.spyOn(applicationSettingsGroupServiceStub, 'updateApplicationSettingById').mockReturnValue(throwError(error));
      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });
      expect(effects.updateMepGridView$).toBeObservable(expected);
    });
  });

  describe('deleteMepGridView$', () => {
    const groupKey = 'testGroupKey';
    const id = '1';

    it('should return deleteMepGridViewSuccess action when deleteApplicationSettingById succeeds', () => {
      const viewToDelete: Partial<View> = { id: 'idDelete', name: 'Deleted' };
      storeSelectSpy.mockReturnValue(of(viewToDelete));
      const action = MepGridViewsActions.deleteMepGridView({ groupKey, id });
      const completion = MepGridViewsActions.deleteMepGridViewSuccess({ deletedView: viewToDelete as View });

      actions$ = hot('-a-|', { a: action });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      jest.spyOn(serviceStub, 'deleteApplicationSettingById').mockReturnValue(of(true));

      const expected = hot('-b-|', { b: completion });
      expect(effects.deleteMepGridView$).toBeObservable(expected);
    });

    it('should return deleteMepGridViewFailure action when deleteApplicationSettingById fails', () => {
      const error = new Error('Error');
      const action = MepGridViewsActions.deleteMepGridView({ groupKey, id });
      const completion = MepGridViewsActions.deleteMepGridViewFailure({ error });

      actions$ = hot('-a-|', { a: action });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      jest.spyOn(serviceStub, 'deleteApplicationSettingById').mockReturnValue(throwError(error));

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
      jest.spyOn(serviceStub, 'isApplicationSettingsGroupExists').mockReturnValue(of(true));
      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });

      expect(effects.checkIsApplicationSettingsGroupExists$).toBeObservable(expected);
    });

    it('should return checkIsApplicationSettingsGroupExistsSuccess action with false value on success', () => {
      const groupKey = 'testGroupKey';
      const action = MepGridViewsActions.checkIsApplicationSettingsGroupExists({ groupKey });
      const completion = MepGridViewsActions.checkIsApplicationSettingsGroupExistsSuccess({ isExists: false });

      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      jest.spyOn(serviceStub, 'isApplicationSettingsGroupExists').mockReturnValue(of(false));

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
      jest.spyOn(serviceStub, 'isApplicationSettingsGroupExists').mockReturnValue(throwError(error));

      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });

      expect(effects.checkIsApplicationSettingsGroupExists$).toBeObservable(expected);
    });
  });

  describe('setSelectedView$', () => {
    it('should set the session storage view if it is present', () => {
      const views: View[] = [
        { id: '1', name: 'View1', gridConfig: {}, isDefaultView: false },
        { id: '2', name: 'View2', gridConfig: {}, isDefaultView: true }
      ];
      const action = MepGridViewsActions.getAllMepGridViewsSuccess({ views });
      const completion = MepGridViewsActions.setSelectedView({ view: views[0] });
  
      sessionStorageService.get.mockReturnValue('View1');
  
      actions$ = hot('-a-', { a: action });
      const expected = hot('-b-', { b: completion });
  
      expect(effects.setSelectedView$).toBeObservable(expected);
    });
  
    it('shouls set the deafult view if the session storage view is not present', () => {
      const views: View[] = [
        { id: '1', name: 'View1', gridConfig: {}, isDefaultView: false },
        { id: '2', name: 'View2', gridConfig: {}, isDefaultView: true }
      ];
      const action = MepGridViewsActions.getAllMepGridViewsSuccess({ views });
      const completion = MepGridViewsActions.setSelectedView({ view: views[1] });
  
      sessionStorageService.get.mockReturnValue('NonExistentView');
  
      actions$ = hot('-a-', { a: action });
      const expected = hot('-b-', { b: completion });
  
      expect(effects.setSelectedView$).toBeObservable(expected);
    });

    it('should set the first index of the views array if both default view and session storage view is not present', () => {
      const views: View[] = [
        { id: '1', name: 'View1', gridConfig: {}, isDefaultView: false },
        { id: '2', name: 'View2', gridConfig: {}, isDefaultView: false }
      ];
      const action = MepGridViewsActions.getAllMepGridViewsSuccess({ views });
      const completion = MepGridViewsActions.setSelectedView({ view: views[0] });
  
      sessionStorageService.get.mockReturnValue('NonExistentView');
  
      actions$ = hot('-a-', { a: action });
      const expected = hot('-b-', { b: completion });
  
      expect(effects.setSelectedView$).toBeObservable(expected);
    });
  });
});
