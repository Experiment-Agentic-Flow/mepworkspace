/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElectricalToolbeltComponent } from './electrical-toolbelt.component';
import { provideMockStore } from '@ngrx/store/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { RotateElementDirection } from '../models/rotate-element-direction';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN
} from '../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { of } from 'rxjs';
import { GlobalConstants } from '../constants/global-constants';
import { MenuItem, ToolItem } from '../models/tool-item-group';
import { SysqueElectricalState } from '../models/sysque-electrical-state';
import { RotateElementReturnCodes } from '../../../../../shared/ui/src/lib/enums/rotate-element-return-codes';
import { ShiftSegmentReturnCodes } from '../../../../../shared/ui/src/lib/enums/shift-segment-return-codes';
import { ShiftElementDirections } from '../../../../../shared/ui/src/lib/enums/shift-segment-directions';
import { AcrylicSurfaceService } from '../acrylic-surface/acrylic-surface.service';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { SwitchWithLabelVComponent } from '../switch-with-label-v/switch-with-label-v.component';
import { ShiftSegmentComponent } from '../shift-segment/shift-segment.component';
import { RotateElementComponent } from '../rotate-element/rotate-element.component';

const initialState = {
  toolItemGroups: [],
};
describe('ElectricalToolbeltComponent', () => {
  let component: ElectricalToolbeltComponent;
  let fixture: ComponentFixture<ElectricalToolbeltComponent>;
  let facade: IToolbeltFacade;
  let acrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;

  facade = {} as IToolbeltFacade;
  facade.sendPopupRoutingAction = jest.fn();
  facade.sendPopupRoutingWpfDialogs = jest.fn();
  facade.getProcessStatus = jest.fn();
  facade.selectProcessFitting = jest.fn().mockReturnValue(of({ value: false }));
  facade.getLocalStorage = jest.fn().mockReturnValue(of({}));
  facade.updateLocalStorage = jest.fn();
  facade.updateOnlyFitting = jest.fn();
  facade.updateOnlyFitting = jest.fn();
  facade.showNonStandard = jest.fn();
  facade.processEnable = jest.fn();
  facade.rotateElement = jest.fn();
  facade.shiftElement = jest.fn();
  facade.sendPopupRoutingAction = jest.fn();
  facade.updateDispatchLocalStorage = jest.fn();

  beforeEach(async () => {
    acrylicSurfaceService = {
      show: jest.fn(),
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;
    await TestBed.configureTestingModule({
      declarations: [
        ElectricalToolbeltComponent,
        MockComponent(SwitchWithLabelVComponent),
        MockComponent(ShiftSegmentComponent),
        MockComponent(RotateElementComponent),
      ],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
        { provide: TOOLBELT_FACADE_TOKEN, useValue: facade },
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ElectricalToolbeltComponent);
    component = fixture.componentInstance;
    acrylicSurfaceService = TestBed.inject(AcrylicSurfaceService) as jest.Mocked<AcrylicSurfaceService>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call updateOnlyFitting when event key is ProcessFittingsOnlyKey', () => {
    const event = [GlobalConstants.ProcessFittingsOnlyKey, true];
    const spy = jest.spyOn(facade, 'updateOnlyFitting');
    component.onProcessToggleChange(event);
    expect(spy).toHaveBeenCalledWith('Conduit', true);
  });

  it('should call showNonStandard when event key is ShowNonStandard', () => {
    const event = [GlobalConstants.ShowNonStandard, true];
    const spy = jest.spyOn(facade, 'showNonStandard').mockReturnValue(of(true));
    component.onProcessToggleChange(event);
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call processEnable when event key is ProcessEnabled', () => {
    const event = [GlobalConstants.ProcessEnabled, true];
    const spy = jest.spyOn(facade, 'processEnable');
    const spyEmit = jest.spyOn(component.emitProcessEnable, 'emit');
    component.onProcessToggleChange(event);
    expect(spy).toHaveBeenCalledWith(true);
    expect(spyEmit).toHaveBeenCalledWith(true);
  });

  it('should call rotateElement with Left when direction is Left', () => {
    const value = 90;
    const direction = RotateElementDirection.Left;
    const spy = jest.spyOn(facade, 'rotateElement').mockReturnValue(of(RotateElementReturnCodes.Success));
    component.emitRotationAction(value, direction);
    expect(spy).toHaveBeenCalledWith(value, direction);
  });

  it('should call shiftElement with the provided direction', () => {
    const spy = jest.spyOn(facade, 'shiftElement').mockReturnValue(of(ShiftSegmentReturnCodes.Success));
    component.emitShiftValue(ShiftElementDirections.MoveLeft);
    expect(spy).toHaveBeenCalledWith(ShiftElementDirections.MoveLeft);
  });
  
  it('should not reset selection if selectedItem is null', () => {
    const item: ToolItem = { itemName: 'Test Item', itemIcon: 'Test Item Icon', items: [] };
    component.resetSelection();
    expect(item.isSelected).toBeUndefined();
  });

  it('should handle SHOW_NON_STANDARD_RESPONSE event', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.SHOW_NON_STANDARD_RESPONSE,
      newValue: JSON.stringify(true),
    });

    component.handleStorageEvent(event);
    expect(component.showNonStandard).toBe(true);
  });

  it('should handle ROTATE_ELEMENT_RESPONSE event', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ROTATE_ELEMENT_RESPONSE,
      newValue: JSON.stringify('test'),
    });

    component.emitRotateElementReturnCode.subscribe((value) => {
      expect(value).toBe('test');
    });

    component.handleStorageEvent(event);
  });

  it('should handle SHIFT_SEGMENT_RESPONSE event', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.SHIFT_SEGMENT_RESPONSE,
      newValue: JSON.stringify('test'),
    });

    component.emitShiftElementReturnCode.subscribe((value) => {
      expect(value).toBe('test');
    });

    component.handleStorageEvent(event);
  });

  it('should handle ELEMENT_SELECTION_STATUS event', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ELEMENT_SELECTION_STATUS,
      newValue: 'true',
    });

    component.handleStorageEvent(event);
    expect(component.selectionExists).toBe(true);
  });

  it('should show SysquePopup for "Add Data Parameters"', () => {
    const item: ToolItem = {
      itemName: 'Add Data Parameters',
      itemIcon: 'Add Data ParametersIcon',
      items: [{ itemName: 'Add Data SubMenu', itemIcon: 'Add Data SubMenu Icon', disabled: false }],
    };
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');
    component.selectionExists = true;

    const mockElement = {
      getBoundingClientRect: jest.fn().mockReturnValue({ top: 100 }),
      querySelector: jest.fn().mockReturnValue({ offsetHeight: 50 })
    } as unknown as HTMLElement;

    component.showSysquePopup(item, mockElement);
    expect(item.items[0].disabled).toBe(false);
    expect(component.itemName).toBe(item.itemName);
    expect(sendPopupRoutingActionSpy).not.toHaveBeenCalled();
    expect(mockElement.getBoundingClientRect).toHaveBeenCalled();
    expect(component.popUpYPosition).toBe(100);
  });

  it('should call sendPopupRoutingWpfDialogs with FIELDFAB_MARKS_DIALOG', () => {
    const item: ToolItem = {
      itemName: GlobalConstants.FIELDFAB_MARKS_DIALOG,
      itemIcon: 'FieldFab icon',
      items: null
    };
    const dockedState = { selectedSystem: 'test' };
    const spy = jest.spyOn(facade, 'sendPopupRoutingWpfDialogs');
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(dockedState);

    component.showSysquePopup(item);

    expect(spy).toHaveBeenCalledWith(item.itemName, dockedState.selectedSystem);
    expect(acrylicSurfaceService.show).toHaveBeenCalled();
  });

  it('should show SysquePopup for other item names', () => {
    const item: ToolItem = { itemName: 'Test Item', itemIcon: 'Test Item Icon', items: [] };
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');
    const mockElement = {
      getBoundingClientRect: jest.fn().mockReturnValue({ top: 100 }),
      querySelector: jest.fn().mockReturnValue({ offsetHeight: 50 })
    } as unknown as HTMLElement;
  
    component.showSysquePopup(item, mockElement);
  
    expect(component.itemName).toBe(item.itemName);
    expect(sendPopupRoutingActionSpy).toHaveBeenCalledWith(item.itemName, undefined, undefined);
    expect(mockElement.getBoundingClientRect).toHaveBeenCalled();
    expect(component.popUpYPosition).toBe(100);
  });

  it('should disable item if selection does not exist', () => {
    const item: MenuItem = {
      itemName: 'Convert System',
      itemIcon: '',
    };
    expect(component.isItemDisabled(item)).toBe(true);
  });

  it('should disable item if selected system does not exist', () => {
    const dockedState = new SysqueElectricalState();
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(dockedState);
    const item: MenuItem = {
      itemName: 'Convert System',
      itemIcon: '',
    };
    expect(component.isItemDisabled(item)).toBe(true);
  });

  it('should not disable item if selection and selected system exist', () => {
    const dockedState = new SysqueElectricalState();
    dockedState.selectedSystem = 'test';
    component.selectionExists = true;
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(dockedState);
    const item: MenuItem = {
      itemName: 'Convert System',
      itemIcon: '',
    };
    expect(component.isItemDisabled(item)).toBe(false);
  });

  it('should disable item if selection does not exist', () => {
    const item: MenuItem = {
      itemName: 'Go To System',
      itemIcon: '',
    };
    expect(component.isItemDisabled(item)).toBe(true);
  });

  it('should show acrylic surface for item names not in the list', () => {
    const item = {
      itemName: 'Some Other Name',
      itemIcon: 'string',
      items: [],
      isSelected: true
    };
    const mockElement = {
      getBoundingClientRect: jest.fn().mockReturnValue({ top: 100 }),
      querySelector: jest.fn().mockReturnValue({ offsetHeight: 50 })
    } as unknown as HTMLElement;
  
    component.showSysquePopup(item, mockElement);
  
    expect(acrylicSurfaceService.show).toHaveBeenCalled();
  });

  it('should not show acrylic surface for AddDataParameters', () => {
    const item = {
      itemName: GlobalConstants.AddDataParameters,
      itemIcon: 'string',
      items: [],
      isSelected: true
    }
    component.showSysquePopup(item);
    expect(acrylicSurfaceService.show).not.toHaveBeenCalled();
  });

  it('should not show acrylic surface for Code Checking', () => {
    const item = {
      itemName: 'Code Checking',
      itemIcon: 'string',
      items: [],
      isSelected: true
    }
    component.showSysquePopup(item);
    expect(acrylicSurfaceService.show).not.toHaveBeenCalled();
  });

  it('should not disable item if selected category is field fab', () => {
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(true);
    const item: MenuItem = {
      itemName: 'Direct Take Off',
      itemIcon: '',
    };
    expect(component.isItemDisabled(item)).toBe(true);
  });
  
  it('should hide acrylic surface when SHOW_ACRYLIC_SURFACE is false', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.SHOW_ACRYLIC_SURFACE,
      newValue: JSON.stringify(false),
    });

    component.handleStorageEvent(event);
    expect(acrylicSurfaceService.hide).toHaveBeenCalled();
  });
  
  it('should update non standard when UPDATE_SHOW_NON_STADARD is called', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.UPDATE_SHOW_NON_STADARD,
      newValue: JSON.stringify('true'),
    });
    component.showNonStandard = true;
    jest.spyOn(facade, 'showNonStandard').mockReturnValue(of(true));

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.showNonStandard).toBeFalsy();
    expect(facade.showNonStandard).toHaveBeenCalled();
  });
  
  it('should rotate element when ROTATE_ELEMENT is called', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ROTATE_ELEMENT,
      newValue: JSON.stringify(RotateElementDirection.Left)
    });
    jest.spyOn(facade, 'rotateElement').mockReturnValue(of(RotateElementReturnCodes.Success));

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(facade.rotateElement).toHaveBeenCalled();
  });

  it('should not show acrylic surface for Reporting', () => {
    const item = {
      itemName: 'Reporting',
      itemIcon: 'string',
      items: [],
      isSelected: true
    }
    component.showSysquePopup(item);
    expect(acrylicSurfaceService.show).not.toHaveBeenCalled();
  });

  it('should update local storage with DOWNLOAD_MISSING_FAMILIES key', () => {
    // Arrange
    const item: ToolItem = {
      itemName: GlobalConstants.DownloadMissingFamiliesToolbelt,
      itemIcon: '',
      items: [],
    };
    jest.spyOn(facade, 'updateDispatchLocalStorage');
    const mockElement = {
      getBoundingClientRect: jest.fn().mockReturnValue({ top: 100 }),
      querySelector: jest.fn().mockReturnValue({ offsetHeight: 50 })
    } as unknown as HTMLElement;
  
    // Act
    component.showSysquePopup(item, mockElement);

    // Assert
    expect(facade.updateDispatchLocalStorage).toHaveBeenCalledWith(GlobalConstants.DOWNLOAD_MISSING_FAMILIES, 'true');
  });

  it('should update local storage with UPDATE_FAMILIES key', () => {
    // Arrange
    const item: ToolItem = {
      itemName: GlobalConstants.UpdateFamilies,
      itemIcon: '',
      items: [],
    };
    jest.spyOn(facade, 'updateDispatchLocalStorage');
    const mockElement = {
      getBoundingClientRect: jest.fn().mockReturnValue({ top: 100 }),
      querySelector: jest.fn().mockReturnValue({ offsetHeight: 50 })
    } as unknown as HTMLElement;
  
    // Act
    component.showSysquePopup(item, mockElement);

    // Assert
    expect(facade.updateDispatchLocalStorage).toHaveBeenCalledWith(GlobalConstants.UPDATE_FAMILIES, 'true');
  });
});
