/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysQueContextMenuComponent } from './sysque-context-menu.component';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('ContextMenuComponent', () => {
  let component: SysQueContextMenuComponent;
  let fixture: ComponentFixture<SysQueContextMenuComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SysQueContextMenuComponent],
      imports: [CommonModule],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        provideZoneChangeDetection()
      ]
    });

    fixture = TestBed.createComponent(SysQueContextMenuComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initially have isContextMenuVisible set to false', () => {
    expect(component.isContextMenuVisible).toBeFalsy();
  });

  it('should hide the context menu when contextMenuVisibility is called if isContextMenuVisible is true', () => {
    component.isContextMenuVisible = true;
    component.hideContextMenu = jest.fn();

    component.contextMenuVisibility(new MouseEvent('click'));

    expect(component.hideContextMenu).toHaveBeenCalled();
    expect(component.isContextMenuVisible).toBeTruthy();
  });

  it('should show the context menu when contextMenuVisibility is called if isContextMenuVisible is false', () => {
    component.isContextMenuVisible = false;
    component.contextMenuOpened.emit = jest.fn();

    component.contextMenuVisibility(new MouseEvent('click'));

    expect(component.contextMenuOpened.emit).toHaveBeenCalled();
    expect(component.isContextMenuVisible).toBeTruthy();
  });

  it('should hide the context menu when hideContextMenu is called', () => {
    component.contextMenuVisibility(new MouseEvent('click'));
    component.hideContextMenu();
    
    expect(component.isContextMenuVisible).toBeFalsy();
  });

  it('should emit event and hide context menu when emitEvent is called', () => {
    const testEvent = 'test';

    component.contextMenuItemSelected.emit = jest.fn();
    component.hideContextMenu = jest.fn();

    component.emitEvent(testEvent);

    expect(component.contextMenuItemSelected.emit).toHaveBeenCalledWith(testEvent);
    expect(component.hideContextMenu).toHaveBeenCalled();
  });
});
