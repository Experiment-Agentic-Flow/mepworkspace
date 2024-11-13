/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueDropdownOptionsLineComponent } from './sysque-dropdown-options-line.component';
import { MockModule } from 'ng-mocks';
import { SysqueSelectBoxModule } from '../sysque-select-box';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('SysqueDropdownOptionsLineComponent', () => {
  let component: SysqueDropdownOptionsLineComponent;
  let fixture: ComponentFixture<SysqueDropdownOptionsLineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueDropdownOptionsLineComponent],
      imports: [ CommonModule, MockModule(SysqueSelectBoxModule) ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueDropdownOptionsLineComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit onValueChanged event when the value is changed', () => {
    jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged("test");
    expect(component.valueChanged.emit).toHaveBeenCalledWith("test");
  });
});
