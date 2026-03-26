import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom, Observable, of, ReplaySubject, throwError } from 'rxjs';

import * as GridViewsActions from './grid-views.actions';
import { GridViewsEffects } from './grid-views.effects';
import {
  ApplicationSettingsGroup,
  ApplicationSettingsGroupService,
} from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { HttpClientModule } from '@angular/common/http';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { Store } from '@ngrx/store';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';
import { GRID_VIEWS_FEATURE_KEY } from './grid-views.reducer';

describe('GridViewsEffects', () => {
  let actions$: Observable<any>;
  let effects: GridViewsEffects;
  let applicationSettingsGroupServiceStub: ApplicationSettingsGroupService;
  let sessionStorageService: jest.Mocked<SessionStorageService>;
  const storeSelectSpy = jest.fn();
  const storeSpy: Partial<Store> = {
    select: storeSelectSpy
  }

  const mockEstimateApi = {
    selectedEstimateId$: new ReplaySubject<string>(1)
  };

  const mockAuthenticateApi = {
    userId$: new ReplaySubject<string>(1)
  };

  const mockLicenseApi = {
    licenseAccountId$: new ReplaySubject<string>(1)
  };

  const mockApplicationId = 'test-app-id';

  beforeEach(() => {
    const sessionStorageSpy = {
      'get': jest.fn(),
      'set': jest.fn()
    };
    applicationSettingsGroupServiceStub = MockService(ApplicationSettingsGroupService);
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [
        GridViewsEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: ApplicationSettingsGroupService, useFactory: () => applicationSettingsGroupServiceStub },
        { provide: ENVIRONMENT_APPLICATION_ID, useValue: mockApplicationId },
        { provide: SessionStorageService, useValue: sessionStorageSpy },
        { provide: LicenseApi, useValue: mockLicenseApi },
        { provide: AuthenticateApi, useValue: mockAuthenticateApi },
        { provide: EstimatesApi, useValue: mockEstimateApi },
        { provide: Store, useValue: storeSpy }
      ],
    });

    effects = TestBed.inject(GridViewsEffects);
    sessionStorageService = TestBed.inject(SessionStorageService) as jest.Mocked<SessionStorageService>;
    storeSelectSpy.mockClear();
    storeSelectSpy.mockReturnValue(of());
  });

  describe('constructor', () => {
    it('should set viewSettingsGroupKey when all required values are present', fakeAsync(() => {
      // Arrange
      const estimateId = 'test-estimate-id';
      const userId = 'test-user-id';
      const customerId = 'test-customer-id';
      const expectedKey = `${customerId}.${mockApplicationId}.${userId}.${estimateId}.${GRID_VIEWS_FEATURE_KEY}`;

      // Act - emit values in the correct order to trigger the pipe execution
      mockAuthenticateApi.userId$.next(userId);
      mockLicenseApi.licenseAccountId$.next(customerId);
      mockEstimateApi.selectedEstimateId$.next(estimateId);

      tick();

      // Assert
      expect(effects.viewSettingsGroupKey).toBe(expectedKey);
    }));

    it('should not set viewSettingsGroupKey when estimateId is missing', fakeAsync(() => {
      // Arrange
      const userId = 'test-user-id';
      const customerId = 'test-customer-id';

      effects.viewSettingsGroupKey = undefined;

      // Act
      mockAuthenticateApi.userId$.next(userId);
      mockLicenseApi.licenseAccountId$.next(customerId);
      mockEstimateApi.selectedEstimateId$.next(null);

      tick();

      // Assert
      expect(effects.viewSettingsGroupKey).toBeUndefined();
    }));

    it.each([
      {
        scenario: 'userId is missing',
        userId: null,
        customerId: 'test-customer-id',
      },
      {
        scenario: 'customerId is missing',
        userId: 'test-user-id',
        customerId: null,
      },
    ])(
      'should not set viewSettingsGroupKey when $scenario',
      fakeAsync(({ userId, customerId }) => {
        const estimateId = 'test-estimate-id';

        mockAuthenticateApi.userId$.next(userId);
        mockLicenseApi.licenseAccountId$.next(customerId);
        mockEstimateApi.selectedEstimateId$.next(estimateId);

        tick();

        expect(effects.viewSettingsGroupKey).toBeUndefined();
      })
    );
  });

  describe('getAllMepGridViews$', () => {
    it('should return getAllMepGridViewsSuccess action on success', () => {
      const applicationSettingsGroupServiceStub = TestBed.inject(ApplicationSettingsGroupService);
      const groupKey = 'testGroupKey';
      const data: ApplicationSettingsGroup[] = [{ id: '1', settingName: 'test', value: { gridConfig: {} } }];
      const views: View[] = data.map((group) => effects.settingsGroupToView(group));
      const completion = GridViewsActions.getAllMepGridViewsSuccess({ views });

      jest.spyOn(applicationSettingsGroupServiceStub, 'getAllApplicationSettingsGroups').mockReturnValue(of(data));

      actions$ = hot('-a-|', { a: GridViewsActions.getAllMepGridViews({ groupKey }) });

      const expected = hot('-a-|', {
        a: completion,
      });
      expect(effects.getAllMepGridViews$).toBeObservable(expected);
    });

    it('should return getAllMepGridViewsFailure action on error', () => {
      const error = new Error('Error');
      const action = GridViewsActions.getAllMepGridViews({ groupKey: 'key' });
      const completion = GridViewsActions.getAllMepGridViewsFailure({ error });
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
        const action = GridViewsActions.saveMepGridView({ view });
        const completion = GridViewsActions.saveMepGridViewSuccess({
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
        const action = GridViewsActions.saveMepGridView({ view });
        const completion = GridViewsActions.saveMepGridViewFailure({ error });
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
      const inactiveColumnsInfo = ['origin'];

      const data: ApplicationSettingsGroup = {
        id: '1',
        settingName: 'test',
        value: { gridConfig: {}, isDefaultView: false, inactiveColumnsInfo },
      };
      const completion = GridViewsActions.getMepGridViewByIdSuccess({
        view: { id: '1', name: 'test', gridConfig: {}, isDefaultView: false, inactiveColumnsInfo },
      });
      jest.spyOn(applicationSettingsGroupServiceStub, 'getApplicationSettingById').mockReturnValue(of(data));
      actions$ = hot('-a-|', { a: GridViewsActions.getMepGridViewById({ id }) });

      const expected = hot('-a-|', {
        a: completion,
      });
      expect(effects.getMepGridViewById$).toBeObservable(expected);
    });

    it('should return getMepGridViewByIdFailure action on error', () => {
      const error = new Error('Error');
      const id = '1';
      const action = GridViewsActions.getMepGridViewById({ id });
      const completion = GridViewsActions.getMepGridViewByIdFailure({ error });
      actions$ = hot('-a|-', { a: action });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      jest.spyOn(serviceStub, 'getApplicationSettingById').mockReturnValue(throwError('Error'));
      effects.getMepGridViewById$.subscribe((data) => {
        expect(data.type).toEqual(completion.type);
      });
    });
  });

  describe('updateMepGridView$', () => {
    const id = '1';
    const propertyPath = 'testPropertyPath';
    const value = 'testValue';

    it('should return updateMepGridViewSuccess action when updateApplicationSettingById succeeds', () => {
      const inactiveColumnsInfo = ['origin'];

      const data: ApplicationSettingsGroup = {
        id: '1',
        settingName: 'test',
        value: { gridConfig: {}, isDefaultView: false, inactiveColumnsInfo },
      };
      const view: View = { id: '1', name: 'test', gridConfig: {}, isDefaultView: false, inactiveColumnsInfo };
      const action = GridViewsActions.updateMepGridView({ id, propertyPath, value });
      const completion = GridViewsActions.updateMepGridViewSuccess({ view });
      jest.spyOn(applicationSettingsGroupServiceStub, 'updateApplicationSettingById').mockReturnValue(of(data));
      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });
      expect(effects.updateMepGridView$).toBeObservable(expected);
    });

    it('should return updateMepGridViewFailure action when updateApplicationSettingById fails', () => {
      const error = new Error('Error');
      const action = GridViewsActions.updateMepGridView({ id, propertyPath, value });
      const completion = GridViewsActions.updateMepGridViewFailure({ error });
      jest.spyOn(applicationSettingsGroupServiceStub, 'updateApplicationSettingById').mockReturnValue(throwError(error));
      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });
      expect(effects.updateMepGridView$).toBeObservable(expected);
    });
  });

  describe('deleteMepGridView$', () => {
    const id = '1';

    it('should return deleteMepGridViewSuccess action when deleteApplicationSettingById succeeds', () => {
      const viewToDelete: Partial<View> = { id: 'idDelete', name: 'Deleted' };
      storeSelectSpy.mockReturnValue(of(viewToDelete));
      const action = GridViewsActions.deleteMepGridView({ id });
      const completion = GridViewsActions.deleteMepGridViewSuccess({ deletedView: viewToDelete as View });

      actions$ = hot('-a-|', { a: action });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      jest.spyOn(serviceStub, 'deleteApplicationSettingById').mockReturnValue(of(true));

      const expected = hot('-b-|', { b: completion });
      expect(effects.deleteMepGridView$).toBeObservable(expected);
    });

    it('should return deleteMepGridViewFailure action when deleteApplicationSettingById fails', () => {
      const error = new Error('Error');
      const action = GridViewsActions.deleteMepGridView({ id });
      const completion = GridViewsActions.deleteMepGridViewFailure({ error });

      actions$ = hot('-a-|', { a: action });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      jest.spyOn(serviceStub, 'deleteApplicationSettingById').mockReturnValue(throwError(error));

      const expected = hot('-b-|', { b: completion });
      expect(effects.deleteMepGridView$).toBeObservable(expected);
    });
  });

  describe('checkIsApplicationSettingsGroupExists$', () => {
    it('should return checkIsApplicationSettingsGroupExistsSuccess action with true value on success', () => {
      const action = GridViewsActions.checkAppSettingsGroupExists();
      const completion = GridViewsActions.applicationSettingsGroupCheckSuccess({ isExists: true });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      jest.spyOn(serviceStub, 'isApplicationSettingsGroupExists').mockReturnValue(of(true));
      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });

      expect(effects.checkAppSettingsGroupExists$).toBeObservable(expected);
    });

    it('should return checkAppSettingsGroupExistsSuccess action with false value on success', () => {
      const action = GridViewsActions.checkAppSettingsGroupExists();
      const completion = GridViewsActions.applicationSettingsGroupCheckSuccess({ isExists: false });

      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      jest.spyOn(serviceStub, 'isApplicationSettingsGroupExists').mockReturnValue(of(false));

      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });

      expect(effects.checkAppSettingsGroupExists$).toBeObservable(expected);
    });

    it('should return checkAppSettingsGroupExistsFailure action on error', () => {
      const action = GridViewsActions.checkAppSettingsGroupExists();
      const error = new Error('Error');
      const completion = GridViewsActions.applicationSettingsGroupCheckFailure({ error });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      jest.spyOn(serviceStub, 'isApplicationSettingsGroupExists').mockReturnValue(throwError(error));

      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });

      expect(effects.checkAppSettingsGroupExists$).toBeObservable(expected);
    });
  });

  describe('setSelectedView$', () => {
    const view1: View = { id: '1', name: 'View1', gridConfig: {}, isDefaultView: false };
    const defaultView = { id: '2', name: 'View2', gridConfig: {}, isDefaultView: true };

    it('should set the session storage view if it is present', () => {
      storeSelectSpy.mockReturnValue(of(defaultView));
      sessionStorageService.get.mockReturnValue(view1.name);
      const action = GridViewsActions.getAllMepGridViewsSuccess({ views: [view1] });
      const completion = GridViewsActions.setSelectedView({ view: view1 });

      actions$ = hot('-a-', { a: action });
      const expected = hot('-b-', { b: completion });

      expect(effects.setSelectedView$).toBeObservable(expected);
    });

    it('should set the default view if the session storage view is not present', () => {
      storeSelectSpy.mockReturnValue(of(defaultView));
      const action = GridViewsActions.getAllMepGridViewsSuccess({ views: [view1] });
      const completion = GridViewsActions.setSelectedView({ view: defaultView });

      sessionStorageService.get.mockReturnValue('NonExistentView');

      actions$ = hot('-a-', { a: action });
      const expected = hot('-b-', { b: completion });

      expect(effects.setSelectedView$).toBeObservable(expected);
    });

    it('should set the first index of the views array if both default view and session storage view is not present', () => {
      const noDefaultView = undefined;
      storeSelectSpy.mockReturnValue(of(noDefaultView));
      const action = GridViewsActions.getAllMepGridViewsSuccess({ views: [view1] });
      const completion = GridViewsActions.setSelectedView({ view: view1 });

      sessionStorageService.get.mockReturnValue('NonExistentView');

      actions$ = hot('-a-', { a: action });
      const expected = hot('-b-', { b: completion });

      expect(effects.setSelectedView$).toBeObservable(expected);
    });
  });
});
