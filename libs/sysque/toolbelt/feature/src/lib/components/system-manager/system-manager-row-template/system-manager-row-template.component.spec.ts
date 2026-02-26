/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemManagerRowTemplateComponent } from './system-manager-row-template.component';
import { SystemManagerRowVm } from '../../../models/system-manager-row-vm';
import { GlobalConstants } from '../../../constants/global-constants';
import { SysqueContextMenuModule } from '../../../../../../../shared/ui/src/lib/components/sysque-context-menu';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SystemManagerRowComponent', () => {
  let component: SystemManagerRowTemplateComponent;
  let fixture: ComponentFixture<SystemManagerRowTemplateComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SystemManagerRowTemplateComponent],
      imports: [CommonModule, FormsModule, SysqueContextMenuModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemManagerRowTemplateComponent);
    component = fixture.componentInstance;
    component.rowVm = new SystemManagerRowVm('1', 'Shape1', true, 'System1', '1');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit checkedChange event', () => {
    const spy = jest.spyOn(component.checkedChange, 'emit');
    const event = { detail: true };

    component.onCheckedChange(event);

    expect(spy).toHaveBeenCalledWith({ label: component.rowVm.label, detail: event.detail });
  });

  it('should emit switchChange event', () => {
    const spy = jest.spyOn(component.switchChange, 'emit');

    component.onSwitchChange();

    expect(spy).toHaveBeenCalledWith(component.rowVm.label);
  });

  it('should emit handleContextMenuClosing event', () => {
    const spy = jest.spyOn(component.contextMenuVisibility, 'emit');

    component.handleContextMenuVisibility();

    expect(spy).toHaveBeenCalledWith(component.rowVm.label);
  });

  it('should handle "Duplicate" category context menu item', () => {
    const system = 'test';
    const spy = jest.spyOn(component.duplicateSystem, 'emit');

    component.handleContextMenuItem(GlobalConstants.DuplicateMenuItem, system);

    expect(spy).toHaveBeenCalledWith(system);
  });

  it('should handle "Rename" category context menu item', () => {
    const system = 'test';
    const spy = jest.spyOn(component.renameSystem, 'emit');

    component.handleContextMenuItem(GlobalConstants.RenameMenuItem, system);

    expect(spy).toHaveBeenCalledWith(system);
  });

  it('should handle "Set Component Priority" category context menu item', () => {
    const system = 'test';
    const spy = jest.spyOn(component.setComponentPriority, 'emit');

    component.handleContextMenuItem(GlobalConstants.SetComponentPriorityMenuItem, system);

    expect(spy).toHaveBeenCalledWith(system);
  });

  it('should handle "Delete" category context menu item', () => {
    const system = 'test';
    const spy = jest.spyOn(component.deleteSystem, 'emit');

    component.handleContextMenuItem(GlobalConstants.DeleteMenuItem, system);

    expect(spy).toHaveBeenCalledWith(system);
  });

  it('should return false when isSearching is true', () => {
    // Arrange
    component.exportClicked = false;
    component.allSystemsSelected = true;
    component.rowVm = {
      selected: true,
      order: '1',
      switchValue: true,
      shape: 'Shape1',
      label: 'System1',
      index: '1',
    };
    component.isSearching = true;

    // Act & Assert
    expect(component.isDragEnabled()).toBe(false);
  });
});
