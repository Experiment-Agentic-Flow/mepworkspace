// system-operations.component.spec.ts

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemOperationsComponent } from './system-operations.component';
import { AcrylicSurfaceService } from '../../acrylic-surface/acrylic-surface.service';
import { LocalStorageService } from '../../../../../../toolbelt/utils/src/lib/local-storage/local-storage.service';
import { SystemOperationsService } from './system-operations.service';
import { ChangeDetectorRef, provideZoneChangeDetection } from '@angular/core';
import { GlobalConstants } from '../../constants/global-constants';
import { MenuItem } from './types';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { SysquePopupConfig } from '../../models/sysque-popup-config';

jest.mock('../../popup-dialog-factory/popup-dialog.facade', () => ({
  createDialog: jest.fn(),
}));

describe('SystemOperationsComponent', () => {
  let component: SystemOperationsComponent;
  let fixture: ComponentFixture<SystemOperationsComponent>;
  let acrylicSurfaceServiceMock: jest.Mocked<AcrylicSurfaceService>;
  let localStorageServiceMock: jest.Mocked<LocalStorageService>;
  let systemOperationsServiceMock: jest.Mocked<SystemOperationsService>;
  let changeDetectorRefMock: jest.Mocked<ChangeDetectorRef>;

  beforeEach(async () => {
    acrylicSurfaceServiceMock = {
      show: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    localStorageServiceMock = {
      updateDispatchLocalStorage: jest.fn(),
    } as unknown as jest.Mocked<LocalStorageService>;

    systemOperationsServiceMock = {
      openDialog: jest.fn(),
    } as unknown as jest.Mocked<SystemOperationsService>;

    changeDetectorRefMock = {
      markForCheck: jest.fn(),
    } as unknown as jest.Mocked<ChangeDetectorRef>;

    await TestBed.configureTestingModule({
      declarations: [SystemOperationsComponent],
      providers: [
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceServiceMock },
        { provide: LocalStorageService, useValue: localStorageServiceMock },
        { provide: SystemOperationsService, useValue: systemOperationsServiceMock },
        { provide: ChangeDetectorRef, useValue: changeDetectorRefMock },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemOperationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
    window.removeEventListener(GlobalConstants.STORAGE, component.storageEventListener.bind(component));
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('Getters', () => {
    describe('isRenameDeleteDisabled', () => {
      it('should return true when selectedSystem is empty', () => {
        component.selectedSystem = '';
        expect(component.isRenameDeleteDisabled).toBe(true);
      });

      it('should return false when selectedSystem is not empty', () => {
        component.selectedSystem = 'System1';
        expect(component.isRenameDeleteDisabled).toBe(false);
      });
    });

    describe('menuItems', () => {
      it('should return menu items with correct labels and disabled states when selectedSystem is empty', () => {
        component.selectedSystem = '';
        const expectedMenuItems: MenuItem[] = [
          { label: GlobalConstants.CreateSystem, disabled: false },
          { label: GlobalConstants.RenameSystem, disabled: true },
          { label: GlobalConstants.DeleteSystem, disabled: true },
        ];
        expect(component.menuItems).toEqual(expectedMenuItems);
      });

      it('should return menu items with correct labels and disabled states when selectedSystem is not empty', () => {
        component.selectedSystem = 'System1';
        const expectedMenuItems: MenuItem[] = [
          { label: GlobalConstants.CreateSystem, disabled: false },
          { label: GlobalConstants.RenameSystem, disabled: false },
          { label: GlobalConstants.DeleteSystem, disabled: false },
        ];
        expect(component.menuItems).toEqual(expectedMenuItems);
      });
    });
  });

  describe('ngOnInit', () => {
    it('should add a storage event listener', () => {
      const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
      component.ngOnInit();
      expect(addEventListenerSpy).toHaveBeenCalledWith(
        GlobalConstants.STORAGE,
        expect.any(Function)
      );
    });
  });

  describe('handleContextMenuItem', () => {
    let sysquePopupConfig: SysquePopupConfig;

    beforeEach(() => {
      sysquePopupConfig = new SysquePopupConfig();
    });

    it('should handle CreateSystem item', () => {
      const item = GlobalConstants.CreateSystem;
      component.handleContextMenuItem(item);

      expect(localStorageServiceMock.updateDispatchLocalStorage).toHaveBeenCalledWith(
        GlobalConstants.SCOPE,
        GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY
      );
      expect(acrylicSurfaceServiceMock.show).toHaveBeenCalled();
      expect(createDialog).toHaveBeenCalledWith(sysquePopupConfig, GlobalConstants.CREATE_SYSTEM_NAME_DIALOG);
      expect(systemOperationsServiceMock.openDialog).toHaveBeenCalledWith(
        GlobalConstants.CREATE_SYSTEM_NAME_DIALOG,
        sysquePopupConfig.width,
        sysquePopupConfig.height
      );
    });

    it('should handle RenameSystem item', () => {
      const item = GlobalConstants.RenameSystem;
      component.handleContextMenuItem(item);

      expect(localStorageServiceMock.updateDispatchLocalStorage).toHaveBeenCalledWith(
        GlobalConstants.SCOPE,
        GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY
      );
      expect(acrylicSurfaceServiceMock.show).toHaveBeenCalled();
      expect(createDialog).toHaveBeenCalledWith(sysquePopupConfig, GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);
      expect(systemOperationsServiceMock.openDialog).toHaveBeenCalledWith(
        GlobalConstants.RENAME_SYSTEM_NAME_DIALOG,
        sysquePopupConfig.width,
        sysquePopupConfig.height
      );
    });

    it('should handle DeleteSystem item', () => {
      const item = GlobalConstants.DeleteSystem;
      component.handleContextMenuItem(item);

      expect(localStorageServiceMock.updateDispatchLocalStorage).toHaveBeenCalledWith(
        GlobalConstants.SCOPE,
        GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY
      );
      expect(acrylicSurfaceServiceMock.show).toHaveBeenCalled();
      expect(createDialog).toHaveBeenCalledWith(sysquePopupConfig, GlobalConstants.DELETE_SYSTEM_NAME_DIALOG);
      expect(systemOperationsServiceMock.openDialog).toHaveBeenCalledWith(
        GlobalConstants.DELETE_SYSTEM_NAME_DIALOG,
        sysquePopupConfig.width,
        sysquePopupConfig.height
      );
    });

    it('should do nothing for unknown items', () => {
      const item = 'UnknownItem';
      component.handleContextMenuItem(item);

      expect(localStorageServiceMock.updateDispatchLocalStorage).toHaveBeenCalledWith(
        GlobalConstants.SCOPE,
        GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY
      );
      expect(acrylicSurfaceServiceMock.show).toHaveBeenCalled();
      expect(createDialog).not.toHaveBeenCalledWith(expect.anything(), expect.anything());
      expect(systemOperationsServiceMock.openDialog).not.toHaveBeenCalled();
    });
  });

  describe('storageEventListener', () => {
    it('should update selectedSystem when event key matches', () => {
      const event: StorageEvent = {
        key: GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
        newValue: JSON.stringify({ selectedSystem: 'System1' }),
      } as StorageEvent;

      component.storageEventListener(event);

      expect(component.selectedSystem).toBe('System1');
    });

    it('should not update selectedSystem or mark for check when event key does not match', () => {
      const event: StorageEvent = {
        key: 'AnotherKey',
        newValue: JSON.stringify({ selectedSystem: 'System1' }),
      } as StorageEvent;

      component.storageEventListener(event);

      expect(component.selectedSystem).toBe('');
      expect(changeDetectorRefMock.markForCheck).not.toHaveBeenCalled();
    });

    it('should handle invalid JSON in newValue gracefully', () => {
      const event: StorageEvent = {
        key: GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
        newValue: 'invalid JSON',
      } as StorageEvent;

      jest.spyOn(JSON, 'parse').mockImplementationOnce(() => {
        throw new Error('Invalid JSON');
      });

      expect(() => component.storageEventListener(event)).toThrow('Invalid JSON');

      (JSON.parse as jest.Mock).mockRestore();
    });
  });
});
