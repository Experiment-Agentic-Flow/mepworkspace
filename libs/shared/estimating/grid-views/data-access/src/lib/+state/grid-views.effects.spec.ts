import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { firstValueFrom } from 'rxjs';

import * as GridViewsActions from './grid-views.actions';
import { GridViewsEffects } from './grid-views.effects';
import {
  ApplicationSettingsGroup,
  ApplicationSettingsGroupService,
} from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { MockService } from 'ng-mocks';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { Store } from '@ngrx/store';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';
import { GRID_VIEWS_CONFIG, GRID_VIEWS_SAVE_SCOPE, GridViewsSaveScope } from '../config/grid-views.config';
import { USER_SELECTED_VIEW } from '@hcworkspace/shared/estimating/grid-views/model';

describe('GridViewsEffects', () => {
  let actions$: Observable<any>;
  let actionsSubject: ReplaySubject<any>;
  let effects: GridViewsEffects;
  let applicationSettingsGroupService: ApplicationSettingsGroupService;
  let sessionStorageService: jest.Mocked<SessionStorageService>;
  let storeSelectSpy: jest.Mock;
  let mockEstimateApi: { selectedEstimateId$: ReplaySubject<string> };
  let mockAuthenticateApi: { userId$: ReplaySubject<string> };
  let mockLicenseApi: { licenseAccountId$: ReplaySubject<string> };

  const mockApplicationId = 'test-app-id';
  const customerId = 'test-customer-id';
  const userId = 'test-user-id';
  const estimateId = 'test-estimate-id';
  const estimateScopeGroupKey = `${customerId}.${mockApplicationId}.${userId}.${estimateId}.mepGridViews`;
  const userScopeGroupKey = `${customerId}.${mockApplicationId}.${userId}.mepGridViews`;

  const createStore = (): Partial<Store> => ({
    select: storeSelectSpy,
  });

  const setup = (saveScope: GridViewsSaveScope = GRID_VIEWS_SAVE_SCOPE.ESTIMATE) => {
    TestBed.resetTestingModule();
    actionsSubject = new ReplaySubject<any>(1);
    actions$ = actionsSubject.asObservable();
    mockEstimateApi = { selectedEstimateId$: new ReplaySubject<string>(1) };
    mockAuthenticateApi = { userId$: new ReplaySubject<string>(1) };
    mockLicenseApi = { licenseAccountId$: new ReplaySubject<string>(1) };
    storeSelectSpy = jest.fn().mockReturnValue(of(undefined));

    const sessionStorageSpy = {
      get: jest.fn(),
      set: jest.fn(),
    };

    applicationSettingsGroupService = MockService(ApplicationSettingsGroupService);

    TestBed.configureTestingModule({
      providers: [
        GridViewsEffects,
        provideMockActions(() => actions$),
        { provide: ApplicationSettingsGroupService, useValue: applicationSettingsGroupService },
        { provide: ENVIRONMENT_APPLICATION_ID, useValue: mockApplicationId },
        { provide: SessionStorageService, useValue: sessionStorageSpy },
        { provide: LicenseApi, useValue: mockLicenseApi },
        { provide: AuthenticateApi, useValue: mockAuthenticateApi },
        { provide: EstimatesApi, useValue: mockEstimateApi },
        { provide: Store, useValue: createStore() },
        { provide: GRID_VIEWS_CONFIG, useValue: { saveScope } },
      ],
    });

    effects = TestBed.inject(GridViewsEffects);
    sessionStorageService = TestBed.inject(SessionStorageService) as jest.Mocked<SessionStorageService>;
  };

  const emitEstimateContext = () => {
    mockAuthenticateApi.userId$.next(userId);
    mockLicenseApi.licenseAccountId$.next(customerId);
    mockEstimateApi.selectedEstimateId$.next(estimateId);
  };

  const emitUserContext = () => {
    mockAuthenticateApi.userId$.next(userId);
    mockLicenseApi.licenseAccountId$.next(customerId);
  };

  beforeEach(() => {
    setup('estimate');
  });

  describe('getAllGridViews$', () => {
    it('should return success and filter default views', async () => {
      const data: ApplicationSettingsGroup[] = [
        { id: '1', settingName: 'default', value: { gridConfig: {}, isDefaultView: true } },
        { id: '2', settingName: 'custom', value: { gridConfig: {}, isDefaultView: false } },
      ];
      jest
        .spyOn(applicationSettingsGroupService, 'getAllApplicationSettingsGroups')
        .mockReturnValue(of(data));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.getAllGridViews());
      const result = await firstValueFrom(effects.getAllGridViews$);

      expect(applicationSettingsGroupService.getAllApplicationSettingsGroups).toHaveBeenCalledWith(
        estimateScopeGroupKey
      );
      expect(result).toEqual(
        GridViewsActions.getAllGridViewsSuccess({
          views: [{ id: '2', name: 'custom', gridConfig: {}, isDefaultView: false, inactiveColumnsInfo: [] }],
        })
      );
    });

    it('should return failure on error', async () => {
      const error = new Error('Error');
      jest
        .spyOn(applicationSettingsGroupService, 'getAllApplicationSettingsGroups')
        .mockReturnValue(throwError(() => error));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.getAllGridViews());
      const result = await firstValueFrom(effects.getAllGridViews$);

      expect(result).toEqual(GridViewsActions.getAllGridViewsFailure({ error }));
    });
  });

  describe('saveGridView$', () => {
    const view: View = { id: '1', name: 'test', gridConfig: {} };
    const settingsGroup: ApplicationSettingsGroup = {
      id: '1',
      settingName: 'test',
      value: { gridConfig: {}, isDefaultView: false },
    };

    it('should return success when save call succeeds', async () => {
      jest
        .spyOn(applicationSettingsGroupService, 'saveApplicationSettingsGroup')
        .mockReturnValue(of(settingsGroup));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.saveGridView({ view }));
      const result = await firstValueFrom(effects.saveGridView$);

      expect(applicationSettingsGroupService.saveApplicationSettingsGroup).toHaveBeenCalledWith(
        estimateScopeGroupKey,
        effects.viewToSettingsGroup(view)
      );
      expect(result).toEqual(
        GridViewsActions.saveGridViewSuccess({
          view: effects.settingsGroupToView(settingsGroup),
        })
      );
    });

    it('should return failure when save call fails', async () => {
      const error = new Error('Error');
      jest
        .spyOn(applicationSettingsGroupService, 'saveApplicationSettingsGroup')
        .mockReturnValue(throwError(() => error));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.saveGridView({ view }));
      const result = await firstValueFrom(effects.saveGridView$);

      expect(result).toEqual(GridViewsActions.saveGridViewFailure({ error }));
    });

    it('should ignore default views', async () => {
      const saveSpy = jest.spyOn(applicationSettingsGroupService, 'saveApplicationSettingsGroup');

      emitEstimateContext();
      actionsSubject.next(
        GridViewsActions.saveGridView({
          view: { id: 'default', name: 'Default', isDefaultView: true },
        })
      );

      let emitted = false;
      effects.saveGridView$.subscribe(() => {
        emitted = true;
      });

      await Promise.resolve();
      expect(emitted).toBe(false);
      expect(saveSpy).not.toHaveBeenCalled();
    });
  });

  describe('getGridViewById$', () => {
    it('should return success when fetch by id succeeds', async () => {
      const id = '1';
      const data: ApplicationSettingsGroup = {
        id,
        settingName: 'ById',
        value: { gridConfig: { columns: [] }, isDefaultView: false, inactiveColumnsInfo: ['a'] },
      };

      jest.spyOn(applicationSettingsGroupService, 'getApplicationSettingById').mockReturnValue(of(data));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.getGridViewById({ id }));
      const result = await firstValueFrom(effects.getGridViewById$);

      expect(applicationSettingsGroupService.getApplicationSettingById).toHaveBeenCalledWith(
        estimateScopeGroupKey,
        id
      );
      expect(result).toEqual(
        GridViewsActions.getGridViewByIdSuccess({
          view: { id, name: 'ById', gridConfig: { columns: [] }, isDefaultView: false, inactiveColumnsInfo: ['a'] },
        })
      );
    });

    it('should return failure when fetch by id fails', async () => {
      const error = new Error('id-failure');
      jest.spyOn(applicationSettingsGroupService, 'getApplicationSettingById').mockReturnValue(throwError(() => error));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.getGridViewById({ id: '1' }));
      const result = await firstValueFrom(effects.getGridViewById$);

      expect(result).toEqual(GridViewsActions.getGridViewByIdFailure({ error }));
    });
  });

  describe('updateGridView$', () => {
    it('should return success when update succeeds', async () => {
      const data: ApplicationSettingsGroup = {
        id: '1',
        settingName: 'Updated',
        value: { gridConfig: { columns: ['x'] }, isDefaultView: false, inactiveColumnsInfo: [] },
      };
      jest.spyOn(applicationSettingsGroupService, 'updateApplicationSettingById').mockReturnValue(of(data));

      emitEstimateContext();
      actionsSubject.next(
        GridViewsActions.updateGridView({ id: '1', propertyPath: 'Value', value: { test: true } })
      );
      const result = await firstValueFrom(effects.updateGridView$);

      expect(result).toEqual(
        GridViewsActions.updateGridViewSuccess({
          view: {
            id: '1',
            name: 'Updated',
            gridConfig: { columns: ['x'] },
            isDefaultView: false,
            inactiveColumnsInfo: [],
          },
        })
      );
    });

    it('should return failure when update fails', async () => {
      const error = new Error('update-failure');
      jest
        .spyOn(applicationSettingsGroupService, 'updateApplicationSettingById')
        .mockReturnValue(throwError(() => error));

      emitEstimateContext();
      actionsSubject.next(
        GridViewsActions.updateGridView({ id: '1', propertyPath: 'Value', value: { test: true } })
      );
      const result = await firstValueFrom(effects.updateGridView$);

      expect(result).toEqual(GridViewsActions.updateGridViewFailure({ error }));
    });
  });

  describe('deleteGridView$', () => {
    it('should return success with deleted view from selector', async () => {
      const deletedView: View = { id: '1', name: 'Deleted', gridConfig: {} };
      storeSelectSpy.mockReturnValue(of(deletedView));
      jest.spyOn(applicationSettingsGroupService, 'deleteApplicationSettingById').mockReturnValue(of(true));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.deleteGridView({ id: '1' }));
      const result = await firstValueFrom(effects.deleteGridView$);

      expect(result).toEqual(GridViewsActions.deleteGridViewSuccess({ deletedView }));
    });

    it('should return failure when delete fails', async () => {
      const error = new Error('delete-failure');
      jest.spyOn(applicationSettingsGroupService, 'deleteApplicationSettingById').mockReturnValue(throwError(() => error));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.deleteGridView({ id: '1' }));
      const result = await firstValueFrom(effects.deleteGridView$);

      expect(result).toEqual(GridViewsActions.deleteGridViewFailure({ error }));
    });
  });

  describe('checkAppSettingsGroupExists$', () => {
    it('should use estimate scope group key', async () => {
      jest
        .spyOn(applicationSettingsGroupService, 'isApplicationSettingsGroupExists')
        .mockReturnValue(of(true));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.checkAppSettingsGroupExists());
      const result = await firstValueFrom(effects.checkAppSettingsGroupExists$);

      expect(applicationSettingsGroupService.isApplicationSettingsGroupExists).toHaveBeenCalledWith(
        estimateScopeGroupKey
      );
      expect(result).toEqual(GridViewsActions.applicationSettingsGroupCheckSuccess({ isExists: true }));
    });

    it('should use user scope group key when configured', async () => {
      setup('user');
      jest
        .spyOn(applicationSettingsGroupService, 'isApplicationSettingsGroupExists')
        .mockReturnValue(of(true));

      emitUserContext();
      actionsSubject.next(GridViewsActions.checkAppSettingsGroupExists());
      await firstValueFrom(effects.checkAppSettingsGroupExists$);

      expect(applicationSettingsGroupService.isApplicationSettingsGroupExists).toHaveBeenCalledWith(
        userScopeGroupKey
      );
    });

    it('should return failure action on service error', async () => {
      const error = new Error('Error');
      jest
        .spyOn(applicationSettingsGroupService, 'isApplicationSettingsGroupExists')
        .mockReturnValue(throwError(() => error));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.checkAppSettingsGroupExists());
      const result = await firstValueFrom(effects.checkAppSettingsGroupExists$);

      expect(result).toEqual(GridViewsActions.applicationSettingsGroupCheckFailure({ error }));
    });
  });

  describe('setSelectedView$', () => {
    const view1: View = { id: '1', name: 'View1', gridConfig: {}, isDefaultView: false };
    const defaultView = { id: '2', name: 'View2', gridConfig: {}, isDefaultView: true };

    it('should set the session storage view if it is present', async () => {
      storeSelectSpy.mockReturnValue(of(defaultView));
      sessionStorageService.get.mockReturnValue(view1.name);
      actionsSubject.next(GridViewsActions.getAllGridViewsSuccess({ views: [view1] }));
      const result = await firstValueFrom(effects.setSelectedView$);

      expect(sessionStorageService.get).toHaveBeenCalledWith(USER_SELECTED_VIEW);
      expect(result).toEqual(GridViewsActions.setSelectedView({ view: view1 }));
    });

    it('should set the default view if the session storage view is not present', async () => {
      storeSelectSpy.mockReturnValue(of(defaultView));
      sessionStorageService.get.mockReturnValue('NonExistentView');
      actionsSubject.next(GridViewsActions.getAllGridViewsSuccess({ views: [view1] }));
      const result = await firstValueFrom(effects.setSelectedView$);

      expect(result).toEqual(GridViewsActions.setSelectedView({ view: defaultView }));
    });

    it('should set the first view when session and default are not present', async () => {
      storeSelectSpy.mockReturnValue(of(undefined));
      sessionStorageService.get.mockReturnValue('NonExistentView');
      actionsSubject.next(GridViewsActions.getAllGridViewsSuccess({ views: [view1] }));
      const result = await firstValueFrom(effects.setSelectedView$);

      expect(result).toEqual(GridViewsActions.setSelectedView({ view: view1 }));
    });

    it('should emit nothing when there are no views and no default view', async () => {
      storeSelectSpy.mockReturnValue(of(undefined));
      sessionStorageService.get.mockReturnValue(undefined);

      let emitted = false;
      effects.setSelectedView$.subscribe(() => {
        emitted = true;
      });

      actionsSubject.next(GridViewsActions.getAllGridViewsSuccess({ views: [] }));
      await Promise.resolve();

      expect(emitted).toBe(false);
    });
  });

  describe('group key filtering', () => {
    it('should skip service call until estimate scope values are complete', async () => {
      const existsSpy = jest
        .spyOn(applicationSettingsGroupService, 'isApplicationSettingsGroupExists')
        .mockReturnValue(of(true));

      actionsSubject.next(GridViewsActions.checkAppSettingsGroupExists());
      mockAuthenticateApi.userId$.next(undefined as unknown as string);
      mockLicenseApi.licenseAccountId$.next(customerId);
      mockEstimateApi.selectedEstimateId$.next(estimateId);
      await Promise.resolve();
      expect(existsSpy).not.toHaveBeenCalled();

      mockAuthenticateApi.userId$.next(userId);
      mockLicenseApi.licenseAccountId$.next(undefined as unknown as string);
      mockEstimateApi.selectedEstimateId$.next(estimateId);
      await Promise.resolve();
      expect(existsSpy).not.toHaveBeenCalled();

      mockAuthenticateApi.userId$.next(userId);
      mockLicenseApi.licenseAccountId$.next(customerId);
      mockEstimateApi.selectedEstimateId$.next(estimateId);
      await firstValueFrom(effects.checkAppSettingsGroupExists$);

      expect(existsSpy).toHaveBeenCalledWith(estimateScopeGroupKey);
    });

    it('should skip service call until user scope values are complete', async () => {
      setup('user');
      const existsSpy = jest
        .spyOn(applicationSettingsGroupService, 'isApplicationSettingsGroupExists')
        .mockReturnValue(of(true));

      actionsSubject.next(GridViewsActions.checkAppSettingsGroupExists());
      mockAuthenticateApi.userId$.next(undefined as unknown as string);
      mockLicenseApi.licenseAccountId$.next(customerId);
      await Promise.resolve();
      expect(existsSpy).not.toHaveBeenCalled();

      mockAuthenticateApi.userId$.next(userId);
      mockLicenseApi.licenseAccountId$.next(undefined as unknown as string);
      await Promise.resolve();
      expect(existsSpy).not.toHaveBeenCalled();

      mockAuthenticateApi.userId$.next(userId);
      mockLicenseApi.licenseAccountId$.next(customerId);
      await firstValueFrom(effects.checkAppSettingsGroupExists$);

      expect(existsSpy).toHaveBeenCalledWith(userScopeGroupKey);
    });

    it('should filter out undefined group key while estimate context is incomplete', async () => {
      const existsSpy = jest
        .spyOn(applicationSettingsGroupService, 'isApplicationSettingsGroupExists')
        .mockReturnValue(of(true));

      let emitted = false;
      const sub = effects.checkAppSettingsGroupExists$.subscribe(() => {
        emitted = true;
      });

      actionsSubject.next(GridViewsActions.checkAppSettingsGroupExists());

      // userId is undefined → withLatestFrom emits [estimateId, undefined, customerId]
      // → map returns undefined (falsy branch) → filter(Boolean) drops it
      mockAuthenticateApi.userId$.next(undefined as unknown as string);
      mockLicenseApi.licenseAccountId$.next(customerId);
      mockEstimateApi.selectedEstimateId$.next(estimateId);

      await Promise.resolve();
      expect(existsSpy).not.toHaveBeenCalled();
      expect(emitted).toBe(false);

      sub.unsubscribe();
    });

    it('should filter out undefined group key while user context is incomplete', async () => {
      setup('user');
      const existsSpy = jest
        .spyOn(applicationSettingsGroupService, 'isApplicationSettingsGroupExists')
        .mockReturnValue(of(true));

      let emitted = false;
      const sub = effects.checkAppSettingsGroupExists$.subscribe(() => {
        emitted = true;
      });

      actionsSubject.next(GridViewsActions.checkAppSettingsGroupExists());

      // userId is undefined → combineLatest emits [undefined, customerId]
      // → map returns undefined (falsy branch) → filter(Boolean) drops it
      mockAuthenticateApi.userId$.next(undefined as unknown as string);
      mockLicenseApi.licenseAccountId$.next(customerId);

      await Promise.resolve();
      expect(existsSpy).not.toHaveBeenCalled();
      expect(emitted).toBe(false);

      sub.unsubscribe();
    });
  });

  describe('persistSelectedView$', () => {
    const view: View = { id: '1', name: 'labor view', gridConfig: {}, isDefaultView: false };

    it('should write the selected view name to sessionStorage', async () => {
      actionsSubject.next(GridViewsActions.setSelectedView({ view }));
      await firstValueFrom(effects.persistSelectedView$);

      expect(sessionStorageService.set).toHaveBeenCalledWith(USER_SELECTED_VIEW, view.name);
    });

    it('should write sessionStorage on every distinct setSelectedView dispatch', async () => {
      const view2: View = { id: '2', name: 'All active properties', gridConfig: {}, isDefaultView: true };

      actionsSubject.next(GridViewsActions.setSelectedView({ view }));
      await firstValueFrom(effects.persistSelectedView$);

      actionsSubject.next(GridViewsActions.setSelectedView({ view: view2 }));
      await firstValueFrom(effects.persistSelectedView$);

      expect(sessionStorageService.set).toHaveBeenCalledTimes(2);
      expect(sessionStorageService.set).toHaveBeenNthCalledWith(1, USER_SELECTED_VIEW, view.name);
      expect(sessionStorageService.set).toHaveBeenNthCalledWith(2, USER_SELECTED_VIEW, view2.name);
    });

    it('should not dispatch a new action', () => {
      let dispatched = false;
      const sub = effects.persistSelectedView$.subscribe(() => {
        dispatched = true;
      });

      actionsSubject.next(GridViewsActions.setSelectedView({ view }));
      // effect is dispatch:false — the stream emits the original action, not a new NgRx action
      sub.unsubscribe();
      expect(dispatched).toBe(true);
      // verify set was called (side effect), not a new action
      expect(sessionStorageService.set).toHaveBeenCalledWith(USER_SELECTED_VIEW, view.name);
    });

    it('should not react to unrelated actions', async () => {
      let emitted = false;
      const sub = effects.persistSelectedView$.subscribe(() => {
        emitted = true;
      });

      actionsSubject.next(GridViewsActions.getAllGridViews());
      await Promise.resolve();

      expect(emitted).toBe(false);
      expect(sessionStorageService.set).not.toHaveBeenCalled();
      sub.unsubscribe();
    });
  });

  describe('constructor guard', () => {
    it('should throw when saveScope is not user and EstimatesApi is not provided', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          GridViewsEffects,
          provideMockActions(() => new ReplaySubject<any>(1).asObservable()),
          { provide: ApplicationSettingsGroupService, useValue: MockService(ApplicationSettingsGroupService) },
          { provide: ENVIRONMENT_APPLICATION_ID, useValue: mockApplicationId },
          { provide: SessionStorageService, useValue: { get: jest.fn(), set: jest.fn() } },
          { provide: LicenseApi, useValue: { licenseAccountId$: new ReplaySubject<string>(1) } },
          { provide: AuthenticateApi, useValue: { userId$: new ReplaySubject<string>(1) } },
          { provide: Store, useValue: { select: jest.fn().mockReturnValue(of(undefined)) } },
          { provide: GRID_VIEWS_CONFIG, useValue: { saveScope: GRID_VIEWS_SAVE_SCOPE.ESTIMATE } },
        ],
      });

      expect(() => TestBed.inject(GridViewsEffects)).toThrow(
        `GridViewsEffects: 'EstimatesApi' must be provided when saveScope is '${GRID_VIEWS_SAVE_SCOPE.ESTIMATE}'.`
      );
    });
  });
});
