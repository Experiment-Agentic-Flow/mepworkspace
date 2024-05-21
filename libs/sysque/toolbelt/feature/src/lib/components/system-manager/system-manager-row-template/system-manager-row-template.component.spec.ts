/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemManagerRowTemplateComponent } from './system-manager-row-template.component';
import { SystemManagerRowVm } from '../../../models/system-manager-row-vm';
import { GlobalConstants } from '../../../constants/global-constants';

describe('SystemManagerRowComponent', () => {
  let component: SystemManagerRowTemplateComponent;
  let fixture: ComponentFixture<SystemManagerRowTemplateComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SystemManagerRowTemplateComponent],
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
    //TODO: implement test
    const system = '';

    component.handleContextMenuItem(GlobalConstants.SetComponentPriorityMenuItem, system);
  });

  it('should handle "Delete" category context menu item', () => {
    const system = 'test';
    const spy = jest.spyOn(component.deleteSystem, 'emit');

    component.handleContextMenuItem(GlobalConstants.DeleteMenuItem, system);

    expect(spy).toHaveBeenCalledWith(system);
  });

  it('should should not handle unknown category context menu item', () => {
    //TODO: implement test
    component.handleContextMenuItem('item', '');
  });
});
