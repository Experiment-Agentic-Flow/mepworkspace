import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom, Observable, of, ReplaySubject, throwError } from 'rxjs';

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
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';
import { MEP_GRID_VIEWS_FEATURE_KEY } from '@hcworkspace/livecount/mep-grid-views/data-access';

describe('MepGridViewsEffects', () => {
  let actions$: Observable<any>;
  let effects: MepGridViewsEffects;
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
        MepGridViewsEffects,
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

    effects = TestBed.inject(MepGridViewsEffects);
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
      const expectedKey = `${customerId}.${mockApplicationId}.${userId}.${estimateId}.${MEP_GRID_VIEWS_FEATURE_KEY}`;

      // Act - emit values in the correct order to trigger the pipe execution
      // We need to ensure all sources have values before the selectedEstimateId$ emits
      mockAuthenticateApi.userId$.next(userId);
      mockLicenseApi.licenseAccountId$.next(customerId);
      // This will trigger the withLatestFrom to combine values
      mockEstimateApi.selectedEstimateId$.next(estimateId);

      // Use tick to process all pending asynchronous activities
      tick();

      // Assert
      expect(effects.viewSettingsGroupKey).toBe(expectedKey);
    }));

    it('should not set viewSettingsGroupKey when estimateId is missing', fakeAsync(() => {
      // Arrange
      const userId = 'test-user-id';
      const customerId = 'test-customer-id';

      // First, reset the viewSettingsGroupKey by setting it to undefined
      // This is needed because the previous test might have set it
      effects.viewSettingsGroupKey = undefined;

      // Act - emit values in the correct order
      mockAuthenticateApi.userId$.next(userId);
      mockLicenseApi.licenseAccountId$.next(customerId);
      mockEstimateApi.selectedEstimateId$.next(null);

      // Process any pending asynchronous operations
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
        // Arrange
        const estimateId = 'test-estimate-id';

        // Act - emit values in the correct order
        mockAuthenticateApi.userId$.next(userId);
        mockLicenseApi.licenseAccountId$.next(customerId);
        mockEstimateApi.selectedEstimateId$.next(estimateId);

        // Process any pending asynchronous operations
        tick();

        // Assert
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
        const action = MepGridViewsActions.saveMepGridView({ view });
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
        const action = MepGridViewsActions.saveMepGridView({ view });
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
      const inactiveColumnsInfo = ['origin'];

      const data: ApplicationSettingsGroup = {
        id: '1',
        settingName: 'test',
        value: { gridConfig: {}, isDefaultView: false, inactiveColumnsInfo },
      };
      const completion = MepGridViewsActions.getMepGridViewByIdSuccess({
        view: { id: '1', name: 'test', gridConfig: {}, isDefaultView: false, inactiveColumnsInfo },
      });
      jest.spyOn(applicationSettingsGroupServiceStub, 'getApplicationSettingById').mockReturnValue(of(data));
      actions$ = hot('-a-|', { a: MepGridViewsActions.getMepGridViewById({ id }) });

      const expected = hot('-a-|', {
        a: completion,
      });
      expect(effects.getMepGridViewById$).toBeObservable(expected);
    });

    it('should return getMepGridViewByIdFailure action on error', () => {
      const error = new Error('Error');
      const id = '1';
      const groupKey = 'testGroupKey';
      const action = MepGridViewsActions.getMepGridViewById({ id });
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
      const inactiveColumnsInfo = ['origin'];

      const data: ApplicationSettingsGroup = {
        id: '1',
        settingName: 'test',
        value: { gridConfig: {}, isDefaultView: false, inactiveColumnsInfo },
      };
      const view: View = { id: '1', name: 'test', gridConfig: {}, isDefaultView: false, inactiveColumnsInfo };
      const action = MepGridViewsActions.updateMepGridView({ id, propertyPath, value });
      const completion = MepGridViewsActions.updateMepGridViewSuccess({ view });
      jest.spyOn(applicationSettingsGroupServiceStub, 'updateApplicationSettingById').mockReturnValue(of(data));
      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });
      expect(effects.updateMepGridView$).toBeObservable(expected);
    });

    it('should return updateMepGridViewFailure action when updateApplicationSettingById fails', () => {
      const error = new Error('Error');
      const action = MepGridViewsActions.updateMepGridView({ id, propertyPath, value });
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
      const action = MepGridViewsActions.deleteMepGridView({ id });
      const completion = MepGridViewsActions.deleteMepGridViewSuccess({ deletedView: viewToDelete as View });

      actions$ = hot('-a-|', { a: action });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      jest.spyOn(serviceStub, 'deleteApplicationSettingById').mockReturnValue(of(true));

      const expected = hot('-b-|', { b: completion });
      expect(effects.deleteMepGridView$).toBeObservable(expected);
    });

    it('should return deleteMepGridViewFailure action when deleteApplicationSettingById fails', () => {
      const error = new Error('Error');
      const action = MepGridViewsActions.deleteMepGridView({ id });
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
      const action = MepGridViewsActions.checkIsApplicationSettingsGroupExists();
      const completion = MepGridViewsActions.checkIsApplicationSettingsGroupExistsSuccess({ isExists: true });
      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      jest.spyOn(serviceStub, 'isApplicationSettingsGroupExists').mockReturnValue(of(true));
      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });

      expect(effects.checkIsApplicationSettingsGroupExists$).toBeObservable(expected);
    });

    it('should return checkIsApplicationSettingsGroupExistsSuccess action with false value on success', () => {
      const groupKey = 'testGroupKey';
      const action = MepGridViewsActions.checkIsApplicationSettingsGroupExists();
      const completion = MepGridViewsActions.checkIsApplicationSettingsGroupExistsSuccess({ isExists: false });

      const serviceStub = TestBed.inject(ApplicationSettingsGroupService);
      jest.spyOn(serviceStub, 'isApplicationSettingsGroupExists').mockReturnValue(of(false));

      actions$ = hot('-a-|', { a: action });
      const expected = hot('-b-|', { b: completion });

      expect(effects.checkIsApplicationSettingsGroupExists$).toBeObservable(expected);
    });

    it('should return checkIsApplicationSettingsGroupExistsFailure action on error', () => {
      const groupKey = 'testGroupKey';
      const action = MepGridViewsActions.checkIsApplicationSettingsGroupExists();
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
    const view1: View = { id: '1', name: 'View1', gridConfig: {}, isDefaultView: false };
    const defaultView = { id: '2', name: 'View2', gridConfig: {}, isDefaultView: true };
    
    it('should set the session storage view if it is present', () => {
      storeSelectSpy.mockReturnValue(of(defaultView));
      sessionStorageService.get.mockReturnValue(view1.name);
      const action = MepGridViewsActions.getAllMepGridViewsSuccess({ views: [view1] });
      const completion = MepGridViewsActions.setSelectedView({ view: view1 });
  
      actions$ = hot('-a-', { a: action });
      const expected = hot('-b-', { b: completion });
  
      expect(effects.setSelectedView$).toBeObservable(expected);
    });
  
    it('shouls set the deafult view if the session storage view is not present', () => {
      storeSelectSpy.mockReturnValue(of(defaultView));
      const action = MepGridViewsActions.getAllMepGridViewsSuccess({ views: [view1] });
      const completion = MepGridViewsActions.setSelectedView({ view: defaultView });
  
      sessionStorageService.get.mockReturnValue('NonExistentView');
  
      actions$ = hot('-a-', { a: action });
      const expected = hot('-b-', { b: completion });
  
      expect(effects.setSelectedView$).toBeObservable(expected);
    });

    it('should set the first index of the views array if both default view and session storage view is not present', () => {
      const defaultView = undefined
      storeSelectSpy.mockReturnValue(of(defaultView));
      const action = MepGridViewsActions.getAllMepGridViewsSuccess({ views: [view1] });
      const completion = MepGridViewsActions.setSelectedView({ view: view1 });
  
      sessionStorageService.get.mockReturnValue('NonExistentView');
  
      actions$ = hot('-a-', { a: action });
      const expected = hot('-b-', { b: completion });
  
      expect(effects.setSelectedView$).toBeObservable(expected);
    });
  });
});
