/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueCheckboxOptionsLineComponent } from './sysque-check-box-options-line.component';
import { SysqueCheckBoxVM } from '../../models/sysque-check-box-vm';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks'
import { DxCheckBoxComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysqueCheckboxOptionsLineComponent', () => {
  let component: SysqueCheckboxOptionsLineComponent;
  let fixture: ComponentFixture<SysqueCheckboxOptionsLineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueCheckboxOptionsLineComponent, MockComponent(DxCheckBoxComponent)],
      imports: [ CommonModule],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueCheckboxOptionsLineComponent);
    component = fixture.componentInstance;
  });

  it('should create items for checkboxItems in ngOnInit', () => {
    component.checkboxItems = [
      {label: 'title1', isChecked: false},
      {label: 'title2', isChecked: true}
    ] as SysqueCheckBoxVM[];
    component.ngOnInit();
    expect(component.items.length).toBe(2);
    expect(component.items[0]).toEqual({label: 'title1', isChecked: false});
    expect(component.items[1]).toEqual({label: 'title2', isChecked: true});
  });

  it('should update value and emit event when onValueChanged is called', () => {
    component.checkboxItems = [
      {label: 'title1', isChecked: false},
      {label: 'title2', isChecked: true}
    ] as SysqueCheckBoxVM[];
    jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged(true, 'title1');
    expect(component.valueChanged.emit).toHaveBeenCalledWith({isChecked: true, label: 'title1'});
  });
});
