/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueLocationOptionsLineComponent } from './sysque-location-options-line.component';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { DxTextBoxComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysqueLocationOptionsLineComponent', () => {
  let component: SysqueLocationOptionsLineComponent;
  let fixture: ComponentFixture<SysqueLocationOptionsLineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueLocationOptionsLineComponent, MockComponent(DxTextBoxComponent)],
      imports: [ CommonModule],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueLocationOptionsLineComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit onClick event when the button is clicked', () => {
    jest.spyOn(component.getPath, 'emit');
    component.onClick();
    expect(component.getPath.emit).toHaveBeenCalledWith();
  });

  it('should update value and emit event when onValueChanged is called', () => {
    jest.spyOn(component.valueChanged, 'emit');
    const value = 'test';
    component.onValueChanged(value);
    expect(component.valueChanged.emit).toHaveBeenCalledWith(value);
  });
});
