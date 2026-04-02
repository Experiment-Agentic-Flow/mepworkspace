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

  describe('getAllMepGridViews$', () => {
    it('should return success and filter default views', async () => {
      const data: ApplicationSettingsGroup[] = [
        { id: '1', settingName: 'default', value: { gridConfig: {}, isDefaultView: true } },
        { id: '2', settingName: 'custom', value: { gridConfig: {}, isDefaultView: false } },
      ];
      jest
        .spyOn(applicationSettingsGroupService, 'getAllApplicationSettingsGroups')
        .mockReturnValue(of(data));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.getAllMepGridViews({ groupKey: 'ignored' }));
      const result = await firstValueFrom(effects.getAllMepGridViews$);

      expect(applicationSettingsGroupService.getAllApplicationSettingsGroups).toHaveBeenCalledWith(
        estimateScopeGroupKey
      );
      expect(result).toEqual(
        GridViewsActions.getAllMepGridViewsSuccess({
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
      actionsSubject.next(GridViewsActions.getAllMepGridViews({ groupKey: 'ignored' }));
      const result = await firstValueFrom(effects.getAllMepGridViews$);

      expect(result).toEqual(GridViewsActions.getAllMepGridViewsFailure({ error }));
    });
  });

  describe('saveMepGridView$', () => {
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
      actionsSubject.next(GridViewsActions.saveMepGridView({ view }));
      const result = await firstValueFrom(effects.saveMepGridView$);

      expect(applicationSettingsGroupService.saveApplicationSettingsGroup).toHaveBeenCalledWith(
        estimateScopeGroupKey,
        effects.viewToSettingsGroup(view)
      );
      expect(result).toEqual(
        GridViewsActions.saveMepGridViewSuccess({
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
      actionsSubject.next(GridViewsActions.saveMepGridView({ view }));
      const result = await firstValueFrom(effects.saveMepGridView$);

      expect(result).toEqual(GridViewsActions.saveMepGridViewFailure({ error }));
    });

    it('should ignore default views', async () => {
      const saveSpy = jest.spyOn(applicationSettingsGroupService, 'saveApplicationSettingsGroup');

      emitEstimateContext();
      actionsSubject.next(
        GridViewsActions.saveMepGridView({
          view: { id: 'default', name: 'Default', isDefaultView: true },
        })
      );

      let emitted = false;
      effects.saveMepGridView$.subscribe(() => {
        emitted = true;
      });

      await Promise.resolve();
      expect(emitted).toBe(false);
      expect(saveSpy).not.toHaveBeenCalled();
    });
  });

  describe('getMepGridViewById$', () => {
    it('should return success when fetch by id succeeds', async () => {
      const id = '1';
      const data: ApplicationSettingsGroup = {
        id,
        settingName: 'ById',
        value: { gridConfig: { columns: [] }, isDefaultView: false, inactiveColumnsInfo: ['a'] },
      };

      jest.spyOn(applicationSettingsGroupService, 'getApplicationSettingById').mockReturnValue(of(data));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.getMepGridViewById({ id }));
      const result = await firstValueFrom(effects.getMepGridViewById$);

      expect(applicationSettingsGroupService.getApplicationSettingById).toHaveBeenCalledWith(
        estimateScopeGroupKey,
        id
      );
      expect(result).toEqual(
        GridViewsActions.getMepGridViewByIdSuccess({
          view: { id, name: 'ById', gridConfig: { columns: [] }, isDefaultView: false, inactiveColumnsInfo: ['a'] },
        })
      );
    });

    it('should return failure when fetch by id fails', async () => {
      const error = new Error('id-failure');
      jest.spyOn(applicationSettingsGroupService, 'getApplicationSettingById').mockReturnValue(throwError(() => error));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.getMepGridViewById({ id: '1' }));
      const result = await firstValueFrom(effects.getMepGridViewById$);

      expect(result).toEqual(GridViewsActions.getMepGridViewByIdFailure({ error }));
    });
  });

  describe('updateMepGridView$', () => {
    it('should return success when update succeeds', async () => {
      const data: ApplicationSettingsGroup = {
        id: '1',
        settingName: 'Updated',
        value: { gridConfig: { columns: ['x'] }, isDefaultView: false, inactiveColumnsInfo: [] },
      };
      jest.spyOn(applicationSettingsGroupService, 'updateApplicationSettingById').mockReturnValue(of(data));

      emitEstimateContext();
      actionsSubject.next(
        GridViewsActions.updateMepGridView({ id: '1', propertyPath: 'Value', value: { test: true } })
      );
      const result = await firstValueFrom(effects.updateMepGridView$);

      expect(result).toEqual(
        GridViewsActions.updateMepGridViewSuccess({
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
        GridViewsActions.updateMepGridView({ id: '1', propertyPath: 'Value', value: { test: true } })
      );
      const result = await firstValueFrom(effects.updateMepGridView$);

      expect(result).toEqual(GridViewsActions.updateMepGridViewFailure({ error }));
    });
  });

  describe('deleteMepGridView$', () => {
    it('should return success with deleted view from selector', async () => {
      const deletedView: View = { id: '1', name: 'Deleted', gridConfig: {} };
      storeSelectSpy.mockReturnValue(of(deletedView));
      jest.spyOn(applicationSettingsGroupService, 'deleteApplicationSettingById').mockReturnValue(of(true));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.deleteMepGridView({ id: '1' }));
      const result = await firstValueFrom(effects.deleteMepGridView$);

      expect(result).toEqual(GridViewsActions.deleteMepGridViewSuccess({ deletedView }));
    });

    it('should return failure when delete fails', async () => {
      const error = new Error('delete-failure');
      jest.spyOn(applicationSettingsGroupService, 'deleteApplicationSettingById').mockReturnValue(throwError(() => error));

      emitEstimateContext();
      actionsSubject.next(GridViewsActions.deleteMepGridView({ id: '1' }));
      const result = await firstValueFrom(effects.deleteMepGridView$);

      expect(result).toEqual(GridViewsActions.deleteMepGridViewFailure({ error }));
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
      actionsSubject.next(GridViewsActions.getAllMepGridViewsSuccess({ views: [view1] }));
      const result = await firstValueFrom(effects.setSelectedView$);

      expect(sessionStorageService.get).toHaveBeenCalledWith(USER_SELECTED_VIEW);
      expect(result).toEqual(GridViewsActions.setSelectedView({ view: view1 }));
    });

    it('should set the default view if the session storage view is not present', async () => {
      storeSelectSpy.mockReturnValue(of(defaultView));
      sessionStorageService.get.mockReturnValue('NonExistentView');
      actionsSubject.next(GridViewsActions.getAllMepGridViewsSuccess({ views: [view1] }));
      const result = await firstValueFrom(effects.setSelectedView$);

      expect(result).toEqual(GridViewsActions.setSelectedView({ view: defaultView }));
    });

    it('should set the first view when session and default are not present', async () => {
      storeSelectSpy.mockReturnValue(of(undefined));
      sessionStorageService.get.mockReturnValue('NonExistentView');
      actionsSubject.next(GridViewsActions.getAllMepGridViewsSuccess({ views: [view1] }));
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

      actionsSubject.next(GridViewsActions.getAllMepGridViewsSuccess({ views: [] }));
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
});
