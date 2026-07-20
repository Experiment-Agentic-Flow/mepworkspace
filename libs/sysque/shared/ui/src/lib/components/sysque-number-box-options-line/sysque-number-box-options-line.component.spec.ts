/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueNumberBoxOptionsLineComponent } from './sysque-number-box-options-line.component';
import { SysqueNumberBoxVM } from '../../models/sysque-number-box-vm';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { FormsModule } from '@angular/forms';
import { DxButtonComponent, DxNumberBoxComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChange, provideZoneChangeDetection } from '@angular/core';

describe('SysqueNumberBoxOptionsLineComponent', () => {
  let component: SysqueNumberBoxOptionsLineComponent;
  let fixture: ComponentFixture<SysqueNumberBoxOptionsLineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        SysqueNumberBoxOptionsLineComponent,
        MockComponent(DxButtonComponent),
        MockComponent(DxNumberBoxComponent),
      ],
      imports: [CommonModule, FormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueNumberBoxOptionsLineComponent);
    component = fixture.componentInstance;
  });

  it('should create items for numberBoxItems in ngOnInit', () => {
    component.numberBoxItems = [
      {
        label: 'title1',
        value: 100,
        isMetric: false,
        isInFeet: false,
        isAngle: false,
        height: '100px',
        width: '100px',
        disabled: false,
        minValue: 0,
      },
      {
        label: 'title2',
        value: 200,
        isMetric: true,
        isInFeet: false,
        isAngle: false,
        height: '100px',
        width: '100px',
        disabled: false,
        minValue: 0,
      },
    ] as SysqueNumberBoxVM[];
    component.ngOnChanges({ numberBoxItems: new SimpleChange(null, component.numberBoxItems, true) });
    expect(component.items.length).toBe(2);
    expect(component.items[0]).toEqual({
      label: 'title1',
      value: 100,
      isAngle: false,
      isMetric: false,
      unit: '0#.#####"',
      height: '100px',
      width: '100px',
      disabled: false,
      minValue: 0,
    });
    expect(component.items[1]).toEqual({
      label: 'title2',
      value: 200,
      isAngle: false,
      isMetric: true,
      unit: '0#.#####mm',
      height: '100px',
      width: '100px',
      disabled: false,
      minValue: 0,
    });
  });

  it('should create items for numberBoxItems in ngOnInit', () => {
    component.numberBoxItems = [
      { label: 'title1', value: 100, isAngle: true, height: '100px', width: '100px', disabled: false, minValue: 0 },
    ] as SysqueNumberBoxVM[];
    component.ngOnChanges({ numberBoxItems: new SimpleChange(null, component.numberBoxItems, true) });
    expect(component.items.length).toBe(1);
    expect(component.items[0]).toEqual({
      label: 'title1',
      value: 100,
      isMetric: false,
      isAngle: true,
      unit: '0#°',
      height: '100px',
      width: '100px',
      disabled: false,
      minValue: 0,
    });
  });

  it('should update value and emit event when onValueChanged is called', () => {
    component.numberBoxItems = [
      { label: 'title1', value: 100, isMetric: false },
      { label: 'title2', value: 200, isMetric: true },
    ] as SysqueNumberBoxVM[];
    jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged(1, 'title1');
    expect(component.valueChanged.emit).toHaveBeenCalledWith({ value: 1, label: 'title1' });
  });
});
