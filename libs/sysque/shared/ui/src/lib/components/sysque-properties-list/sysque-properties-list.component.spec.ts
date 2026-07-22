/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysquePropertiesListComponent } from './sysque-properties-list.component';
import { PropertiesListItemsVM } from '../../models/sysque-properties-list-vm';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { DxTextBoxComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysquePropertiesListComponent', () => {
  let component: SysquePropertiesListComponent;
  let fixture: ComponentFixture<SysquePropertiesListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysquePropertiesListComponent, MockComponent(DxTextBoxComponent)],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysquePropertiesListComponent);
    component = fixture.componentInstance;
  });

  it('should create items for propertiesListItems in ngOnInit', () => {
    component.propertiesListItems = [
      { label: 'title1', value: '100', isEditable: false },
      { label: 'title2', value: '200', isEditable: true },
    ] as PropertiesListItemsVM[];
    component.ngOnChanges({
      propertiesListItems: {
        currentValue: component.propertiesListItems,
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true,
      },
    });
    expect(component.items.length).toBe(2);
    expect(component.items[0]).toEqual({ label: 'title1', value: '100', isEditable: false });
    expect(component.items[1]).toEqual({ label: 'title2', value: '200', isEditable: true });
  });

  it('should update value and emit event when onValueChanged is called', () => {
    component.propertiesListItems = [
      { label: 'title1', value: '100', isEditable: false },
      { label: 'title2', value: '200', isEditable: true },
    ] as PropertiesListItemsVM[];
    jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged('1', 'title1');
    expect(component.valueChanged.emit).toHaveBeenCalledWith({ value: '1', label: 'title1' });
  });
});
