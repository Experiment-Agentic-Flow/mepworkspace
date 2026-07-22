/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueOptionsLineComponent } from './sysque-options-line.component';
import { CableTrayComponent } from '../../../../../../toolbelt/feature/src/lib/components/workspace/annotation-settings/annotation-settings-tab/cable-tray/cable-tray.component';
import { SysqueOptionLineVM } from '../../models/sysque-option-line-vm';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysqueOptionsLineComponent', () => {
  let component: SysqueOptionsLineComponent;
  let fixture: ComponentFixture<SysqueOptionsLineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueOptionsLineComponent],
      imports: [CommonModule, FormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueOptionsLineComponent);
    component = fixture.componentInstance;
  });

  it('should create items from sysqueOption array', () => {
    component.sysqueOption = [
      { title: 'title1', content: CableTrayComponent, expanded: false, enabled: true },
      { title: 'title2', content: CableTrayComponent, expanded: true, enabled: false },
    ];
    component.ngOnInit();
    expect(component.items.length).toBe(2);
    expect(component.items[0]).toEqual({
      title: 'title1',
      content: CableTrayComponent,
      expanded: false,
      enabled: true,
    });
    expect(component.items[1]).toEqual({
      title: 'title2',
      content: CableTrayComponent,
      expanded: true,
      enabled: false,
    });
  });

  it('should not expand a disabled item', () => {
    const item = { title: 'test', content: SysqueOptionsLineComponent, enabled: false, expanded: true };
    component.expandedItem = item;
    component.toggleItem(item);
    expect(item.expanded).toBeFalsy();
  });

  it('should collapse the currently expanded item', () => {
    const item1 = { title: 'test1', content: SysqueOptionsLineComponent, enabled: true, expanded: true };
    const item2 = { title: 'test2', content: SysqueOptionsLineComponent, enabled: true, expanded: false };
    component.expandedItem = item1;
    component.toggleItem(item2);
    expect(item1.expanded).toBeFalsy();
    expect(item2.expanded).toBeTruthy();
    expect(component.expandedItem).toEqual(item2);
  });

  it('should collapse the item if it is the currently expanded item', () => {
    const item = { title: 'test', content: SysqueOptionsLineComponent, enabled: true, expanded: true };
    component.expandedItem = item;
    component.toggleItem(item);
    expect(item.expanded).toBeFalsy();
    expect(component.expandedItem).toBeNull();
  });

  it('should expand the item if it is not the currently expanded item', () => {
    const item = { title: 'test', content: SysqueOptionsLineComponent, enabled: true, expanded: false };
    component.expandedItem = null;
    component.toggleItem(item);
    expect(item.expanded).toBeTruthy();
    expect(component.expandedItem).toEqual(item);
  });

  it('should emit itemToggled event when an item is toggled', () => {
    jest.spyOn(component.itemToggled, 'emit');
    const item = { title: 'test', content: SysqueOptionsLineComponent, enabled: true, expanded: false };
    component.toggleItem(item);
    expect(component.itemToggled.emit).toHaveBeenCalledWith(item);
  });

  it('should update value and emit event when onValueChanged is called', () => {
    component.sysqueOption = [
      { title: 'title1', content: CableTrayComponent, expanded: false, enabled: true },
      { title: 'title2', content: CableTrayComponent, expanded: true, enabled: false },
    ] as SysqueOptionLineVM[];
    jest.spyOn(component.switchClicked, 'emit');
    component.onSwitchClick(component.sysqueOption[0]);
    expect(component.switchClicked.emit).toHaveBeenCalledWith({
      title: 'title1',
      content: CableTrayComponent,
      expanded: false,
      enabled: true,
    });
  });
});
