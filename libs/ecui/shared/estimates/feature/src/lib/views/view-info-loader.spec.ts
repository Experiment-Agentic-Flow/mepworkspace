import { of, throwError } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { ViewInfoLoader } from './view-info-loader';
import { ProjectViewService, ProjectViewDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { ViewInfoKeys, ViewInfo, ViewInfoType } from '@hcworkspace/ecui/ui-common';
import { DefaultTwineViews } from '@hcworkspace/ecui/shared/estimates/feature';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { UserAppSettingsViews } from '@hcworkspace/ecui/ui-common-model';

describe('ViewInfoLoader', () => {
  let subject: ViewInfoLoader;

  beforeEach(async () => {
    const projectViewServiceStub = <any>{
      add(item: any) {
        return of(item);
      },
      delete(id: any) {
        return of();
      },
      update(id: string, patch: any) {
        return of();
      },
    };

    const userAppSettingManagerStub = <any>{
      getSettingByKeys(key) {
        return of({});
      },

      setSettingByKeys(value, key) {},

      getSettings() {
        return of({});
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: ProjectViewService, useFactory: () => projectViewServiceStub },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    subject = new ViewInfoLoader(TestBed.inject(TranslocoService), TestBed.inject(UserAppSettingManager));
    subject.projectViewService = TestBed.inject(ProjectViewService);
  });

  describe('userAppDataLoaded', () => {
    it('should set defaultViewId to Takeoff and save settings when defaultViewId is missing', () => {
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      jest.spyOn(userAppSettingManager, 'setSettingByKeys');

      const data = {} as UserAppSettingsViews;
      subject.userAppDataLoaded(data);

      expect(data.defaultViewId).toBe(ViewInfoKeys.Takeoff);
      expect(subject.getDefaultViewId()).toBe(ViewInfoKeys.Takeoff);
      expect(userAppSettingManager.setSettingByKeys).toHaveBeenCalled();
    });

    it('should use default settings and save when views data is null', () => {
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      jest.spyOn(userAppSettingManager, 'setSettingByKeys');

      subject.userAppDataLoaded(null);

      expect(subject.getDefaultViewId()).toBe(ViewInfoKeys.Takeoff);
      expect(userAppSettingManager.setSettingByKeys).toHaveBeenCalled();
    });

    it('should filter out non-user views and duplicate user views when loading userViews', () => {
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      jest.spyOn(userAppSettingManager, 'setSettingByKeys');

      const data: UserAppSettingsViews = {
        defaultViewId: ViewInfoKeys.Takeoff,
        userViews: [
          { id: '1', name: 'UV1', type: 'User' },
          { id: '2', name: 'PV1', type: 'Project' }, // non-user: should be filtered
          { id: '1', name: 'UV1', type: 'User' }, // duplicate: should be filtered
          { id: '3', name: 'UV2', type: 'User' },
        ],
      } as UserAppSettingsViews;

      subject.userAppDataLoaded(data);

      expect(subject.getById('1', ViewInfoType.User)).toBeDefined();
      expect(subject.getById('3', ViewInfoType.User)).toBeDefined();
      // saveCleanedSettings triggered by non-user and duplicate views
      expect(userAppSettingManager.setSettingByKeys).toHaveBeenCalled();
    });

    it('should update clones and default view when updateTwineViews and setDefaultViewId are called', () => {
      subject.getViewInfoList(undefined);

      const dtv = new DefaultTwineViews(TestBed.inject(TranslocoService), [], [], [], []);
      dtv.languageChanged();
      subject.updateTwineViews(dtv);

      subject.setDefaultViewId(ViewInfoKeys.Takeoff);
      expect(subject.getDefaultViewId()).toBe(ViewInfoKeys.Takeoff);
    });
  });

  describe('getPinnedViews', () => {
    it('should return pinned views when the setting exists', () => {
      let result: { id: string; name: string; type: string }[] = [{ id: '1', name: 'name', type: 'type' }];
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      jest.spyOn(userAppSettingManager, 'getSettingByKeys').mockReturnValue(of(result));

      subject.getPinnedViews().subscribe((views) => {
        expect(Array.isArray(views)).toBe(true);
        expect(views.length).toBe(1);
        expect(views[0].id).toBe('1');
        expect(views[0].name).toBe('name');
        expect(views[0].type).toBe('type');
      });
    });

    it('should return an empty array when pinned views are undefined', () => {
      let result: { id: string; name: string; type: string }[]; // undefined
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      jest.spyOn(userAppSettingManager, 'getSettingByKeys').mockReturnValue(of(result));

      subject.getPinnedViews().subscribe((views) => {
        // expect the undefined to be returned as an empty array
        expect(Array.isArray(views)).toBe(true);
        expect(views.length).toBe(0);
      });
    });
  });

  describe('restoreView', () => {
    it('should restore a twine view when the view is Trimble supplied', () => {
      const views = subject.getViewInfoList(undefined);
      const tv1 = views[0];
      expect(tv1.type).toBe(ViewInfoType.TrimbleSupplied);
      const tv2 = subject.restoreView(tv1);
      expect(tv2).toBeDefined();
      expect(tv1.name).toBe(tv2.name);
      expect(tv2.type).toBe(ViewInfoType.TrimbleSupplied);
    });

    it('should restore user view to its pristine state when the view has been modified', () => {
      const views = subject.getViewInfoList(undefined);
      const tv = ViewInfo.deepClone(views[0]);
      tv.type = ViewInfoType.User;
      subject.addViewInfo(tv);

      const originalName = tv.name;
      const modifiedView = ViewInfo.deepClone(tv);
      modifiedView.name = 'Modified Name';

      const restored = subject.restoreView(modifiedView);
      expect(restored).toBeDefined();
      expect(restored.name).toBe(originalName);
    });
  });

  describe('general', () => {
    it('should manage user views through CRUD operations', () => {
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      jest.spyOn(userAppSettingManager, 'setSettingByKeys');

      const views = subject.getViewInfoList(undefined);
      expect(views).toBeDefined();
      expect(views.length).toBe(11);

      // Clone TV since they aren't
      const tv = ViewInfo.deepClone(views[0]);
      tv.type = ViewInfoType.User;
      subject.addViewInfo(tv);
      expect(subject.getById(tv.id, tv.type)).toBeDefined();
      expect(userAppSettingManager.setSettingByKeys).toHaveBeenCalled();

      tv.name = 'UV1';
      subject.updateViewInfo(tv);
      expect(subject.getById(tv.id, tv.type)).toBeDefined();
      expect(userAppSettingManager.setSettingByKeys).toHaveBeenCalledTimes(2);

      const oldName = tv.name;
      tv.name = 'UV2';
      expect(subject.restoreView(tv).name).toBe(oldName);

      subject.deleteViewInfo(tv);
      expect(subject.getById(tv.id, tv.type)).toBeUndefined();
      expect(userAppSettingManager.setSettingByKeys).toHaveBeenCalledTimes(3);
    });

    it('should manage project views through CRUD operations', () => {
      const dto = new ProjectViewDto();
      dto.projectId = 'projectId';
      dto.value = JSON.stringify({ id: '1', name: 'PV1', type: 'Project' });
      const views = subject.getViewInfoList([dto]);

      const tv = ViewInfo.deepClone(views[0]);
      tv.type = ViewInfoType.Project;

      const stub = TestBed.inject(ProjectViewService);
      jest.spyOn(stub, 'add');

      subject.addViewInfo(tv);
      expect(subject.getById(tv.id, tv.type)).toBeDefined();
      expect(stub.add).toHaveBeenCalledTimes(1);

      // View is already in the list — addViewInfo is a no-op for existing IDs
      subject.addViewInfo(tv);
      expect(stub.add).toHaveBeenCalledTimes(1);

      jest.spyOn(stub, 'update');
      tv.name = 'PV1';
      subject.updateViewInfo(tv);
      expect(stub.update).toHaveBeenCalledTimes(1);

      jest.spyOn(stub, 'delete');
      subject.deleteViewInfo(tv);
      expect(subject.getById(tv.id, tv.type)).toBeUndefined();
      expect(stub.delete).toHaveBeenCalledTimes(1);

      // Already deleted — deleteViewInfo is a no-op for missing IDs
      subject.deleteViewInfo(tv);
      expect(stub.delete).toHaveBeenCalledTimes(1);
    });

    it('should handle errors gracefully during project view CRUD operations', () => {
      const dto = new ProjectViewDto();
      dto.projectId = 'projectId';
      dto.value = JSON.stringify({ id: '1', name: 'PV1', type: 'Project' });
      subject.getViewInfoList([dto]);

      const stub = TestBed.inject(ProjectViewService);
      const tv = new ViewInfo();
      tv.id = 'error-view-id';
      tv.name = 'Error View';
      tv.type = ViewInfoType.Project;

      jest.spyOn(stub, 'add').mockReturnValue(throwError('error') as any);
      expect(() => subject.addViewInfo(tv)).not.toThrow();

      // Add via the real stub, then test update error
      const views = subject.getViewInfoList([dto]);
      const existingTv = ViewInfo.deepClone(views[0]);
      existingTv.type = ViewInfoType.Project;
      subject.addViewInfo(existingTv);

      jest.spyOn(stub, 'update').mockReturnValue(throwError('error') as any);
      expect(() => subject.updateViewInfo(existingTv)).not.toThrow();

      jest.spyOn(stub, 'delete').mockReturnValue(throwError('error') as any);
      subject.deleteViewInfo(existingTv);
      expect(() => subject.deleteViewInfo(existingTv)).not.toThrow();
    });
  });

  // Other tests are covered elsewhere
});
