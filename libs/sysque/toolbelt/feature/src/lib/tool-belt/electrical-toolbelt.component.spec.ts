/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElectricalToolbeltComponent } from './electrical-toolbelt.component';
import {
  DxAccordionModule,
  DxButtonModule,
  DxNumberBoxModule,
  DxSwitchModule,
  DxTemplateModule,
} from 'devextreme-angular';
import { ShiftSegmentComponent } from '../shift-segment/shift-segment.component';
import { RotateSegmentComponent } from '../rotate-segment/rotate-segment.component';
import { SwitchWithLabelVComponent } from '../switch-with-label-v/switch-with-label-v.component';
import { provideMockStore } from '@ngrx/store/testing';
import { CUSTOM_ELEMENTS_SCHEMA, ViewContainerRef } from '@angular/core';
import { ShiftAction } from '../models/shift-action';
import { RotationDirection } from '../models/rotation-direction';
import { Store } from '@ngrx/store';
import { ToolBeltState } from '../+state/tool-belt.reducer';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN
} from '../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { of } from 'rxjs';
import { GlobalConstants } from '../constants/global-constants';
import { MenuItem, ToolItem } from '../models/tool-item-group';
import { SysqueElectricalState } from '../models/sysque-electrical-state';
import { NgComponentOutlet } from '@angular/common';
import { ImportScheduleComponent } from '../components/tools/import-schedule/import-schedule.component';
import { IImportScheduleFacade, IMPORT_SCHEDULE_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/import-schedule-facade';

const initialState = {
  toolItemGroups: [],
};
describe('ElectricalToolbeltComponent', () => {
  let component: ElectricalToolbeltComponent;
  let ngComponentOutlet: NgComponentOutlet;
  let fixture: ComponentFixture<ElectricalToolbeltComponent>;
  let store: Store<ToolBeltState>;
  let facade: IToolbeltFacade;
  let importFacade: IImportScheduleFacade;
  importFacade = {} as IImportScheduleFacade;
  importFacade.showWindow = jest.fn();
  facade = {} as IToolbeltFacade;
  facade.sendPopupRoutingAction = jest.fn();
  facade.sendRequest = jest.fn();
  facade.getProcessStatus = jest.fn();
  facade.selectProcessFitting = jest.fn().mockReturnValue(of({ value: false }));
  facade.getLocalStorage = jest.fn().mockReturnValue(of({}));
  facade.updateLocalStorage = jest.fn();
  facade.updateOnlyFitting = jest.fn();
  facade.selectOnlyUpdatedFitting = jest.fn().mockReturnValue(of({ value: true }));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ElectricalToolbeltComponent,
        ShiftSegmentComponent,
        SwitchWithLabelVComponent,
        RotateSegmentComponent,
      ],
      imports: [DxTemplateModule, DxAccordionModule, DxNumberBoxModule, DxButtonModule, DxSwitchModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
        { provide: TOOLBELT_FACADE_TOKEN, useValue: facade },
        { provide: IMPORT_SCHEDULE_FACADE_TOKEN, useValue: importFacade }
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(Store);
    const ngComponentOutlet: ViewContainerRef = {
      createComponent: jest.fn().mockReturnValue({
        instance: new ImportScheduleComponent(importFacade)
      })
    } as any;
    fixture = TestBed.createComponent(ElectricalToolbeltComponent);
    component = fixture.componentInstance;
    component.ngComponentOutlet = ngComponentOutlet;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should create ImportScheduleComponent dynamically', () => {
    const spy = jest.spyOn(component.ngComponentOutlet, 'createComponent');
    component.ngAfterViewInit();
  
    expect(spy).toHaveBeenCalled();
  });

  it('should emit rotation value and direction', () => {
    const value = 5;
    const direction = RotationDirection.Left;

    component.emitRotationValue(value, direction);

    expect(component.rotationValue).toBe(value);
    expect(component.rotationDirection).toBe(direction);
  });

  it('should emit ShiftAction', () => {
    const shiftAction: ShiftAction = { toLeftEnd: false, toLeft: true, toRight: false, toRightEnd: false };
    component.emitShiftValue(shiftAction);
    expect(component.shiftAction).toBe(shiftAction);
  });

  it('should not reset selection if selectedItem is null', () => {
    const item: ToolItem = { itemName: 'Test Item', itemIcon: 'Test Item Icon', items: [] };
    component.resetSelection();
    expect(item.isSelected).toBeUndefined();
  });

  it('should toggle nested menu when called with a ToolItem', () => {
    const item: ToolItem = { itemName: 'Test Item', itemIcon: 'Test Item Icon', items: [] };
    component.selectedItem = null; // Simulating no item selected initially
    component.toggleNestedMenu(item);
    expect(item.isSelected).toBe(true);
  });

  it('should show SysquePopup for "Add Data Parameters"', () => {
    const item: ToolItem = {
      itemName: 'Add Data Parameters',
      itemIcon: 'Add Data ParametersIcon',
      items: [{ itemName: 'Add Data SubMenu', itemIcon: 'Add Data SubMenu Icon', disabled: false }],
    };
    const sendRequestSpy = jest.spyOn(facade, 'sendRequest').mockReturnValue(true);
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');

    component.showSysquePopup(item);

    expect(sendRequestSpy).toHaveBeenCalledWith('SelectionExists');
    expect(item.items[0].disabled).toBe(false);
    expect(component.itemName).toBe(item.itemName);
    expect(sendPopupRoutingActionSpy).not.toHaveBeenCalled();
  });

  it('should show SysquePopup for "Add Data Parameters" with disabled submenu item', () => {
    const item: ToolItem = {
      itemName: 'Add Data Parameters',
      itemIcon: 'Add Data ParametersIcon',
      items: [{ itemName: 'Add Data SubMenu', itemIcon: 'Add Data SubMenu Icon', disabled: true }],
    };
    const sendRequestSpy = jest.spyOn(facade, 'sendRequest').mockReturnValue(false);
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');

    component.showSysquePopup(item);

    expect(sendRequestSpy).toHaveBeenCalledWith('SelectionExists');
    expect(item.items[0].disabled).toBe(true);
    expect(component.itemName).toBe(item.itemName);
    expect(sendPopupRoutingActionSpy).not.toHaveBeenCalled();
  });

  it('should show SysquePopup for other item names', () => {
    const item: ToolItem = { itemName: 'Test Item', itemIcon: 'Test Item Icon', items: [] };
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');

    component.showSysquePopup(item);

    expect(component.itemName).toBe(item.itemName);
    expect(sendPopupRoutingActionSpy).toHaveBeenCalledWith(item.itemName, undefined, undefined);
  });

  it('should update only fitting process when process toggle changes', () => {
    // Arrange
    const event = [null, true];
    component.dockedState.selectedCategory = '';
    component.dockedState.onlyFittingProcess = false;
    const selectedCategory = 'Conduit';
    const response = { value: true };
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateOnlyFittingSpy = jest.spyOn(facade, 'updateOnlyFitting');
    const selectOnlyUpdatedFittingSpy = jest.spyOn(facade, 'selectOnlyUpdatedFitting');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    // Act
    component.onProcessToggleChange(event);

    // Assert
    expect(sendPopupRoutingActionSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE);
    expect(updateOnlyFittingSpy).toHaveBeenCalledWith(selectedCategory, true);
    expect(selectOnlyUpdatedFittingSpy).toHaveBeenCalled();
    expect(component.dockedState.onlyFittingProcess).toBe(response.value);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE, component.dockedState);
  });

  it('should disable item if selection does not exist', () => {
    jest.spyOn(facade, 'sendRequest').mockReturnValue(false);
    const item: MenuItem = {
      itemName: 'Convert System',
      itemIcon: '',
    };
    expect(component.isItemDisabled(item)).toBe(true);
  });

  it('should disable item if selected system does not exist', () => {
    const dockedState = new SysqueElectricalState();
    jest.spyOn(facade, 'sendRequest').mockReturnValue(true);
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
    jest.spyOn(facade, 'sendRequest').mockReturnValue(true);
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(dockedState);
    const item: MenuItem = {
      itemName: 'Convert System',
      itemIcon: '',
    };
    expect(component.isItemDisabled(item)).toBe(false);
  });

  it('should not disable item if it is not in the specified list', () => {
    const item: MenuItem = {
      itemName: 'Go To System',
      itemIcon: '',
    };
    expect(component.isItemDisabled(item)).toBe(false);
  });
});
