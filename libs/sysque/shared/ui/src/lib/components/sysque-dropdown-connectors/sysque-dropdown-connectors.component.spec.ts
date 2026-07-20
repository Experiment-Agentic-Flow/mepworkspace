/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueDropdownConnectorsComponent } from './sysque-dropdown-connectors.component';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { SysqueSelectBoxComponent } from '../sysque-select-box';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysqueDropdownConnectorsComponent', () => {
  let component: SysqueDropdownConnectorsComponent;
  let fixture: ComponentFixture<SysqueDropdownConnectorsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueDropdownConnectorsComponent, MockComponent(SysqueSelectBoxComponent)],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueDropdownConnectorsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should init', () => {
    component.connectors = [
      {
        label: 'C1',
        data: ['Female End1', 'Female End2', 'Plain End'],
      },
    ];
    component.ngOnChanges({
      connectors: {
        currentValue: component.connectors,
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true,
      },
    });
    expect(component.items.length).toBe(1);
    expect(component.items[0].label).toBe('C1');
    expect(component.items[0].placeholder).toBe('Connector');
    expect(component.items[0].selectedValue).toBe('Female End1');
    expect(component.items[0].width).toBe('100%');
    expect(component.items[0].height).toBe('30px');
  });

  it('should init with default values', () => {
    component.connectors = [
      {
        label: 'C1',
        data: ['Female End1', 'Female End2', 'Plain End'],
        placeholder: 'Connector',
        selectedValue: 'Plain End',
        width: '50%',
        height: '40px',
      },
    ];
    component.ngOnChanges({
      connectors: {
        currentValue: component.connectors,
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true,
      },
    });
    expect(component.items.length).toBe(1);
    expect(component.items[0].label).toBe('C1');
    expect(component.items[0].placeholder).toBe('Connector');
    expect(component.items[0].selectedValue).toBe('Plain End');
    expect(component.items[0].width).toBe('50%');
    expect(component.items[0].height).toBe('40px');
  });

  it('should emit onValueChanged', () => {
    const spy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged('test', 'test', 0);
    expect(spy).toHaveBeenLastCalledWith({ label: 'test', value: 'test', index: 0 });
  });

  it('should emit onClick', () => {
    const spy = jest.spyOn(component.getLink, 'emit');
    component.onClick();
    expect(spy).toHaveBeenCalled();
  });
});
