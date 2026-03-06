/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueSelectColorComponent } from './sysque-select-color.component';
import { DxSelectBoxComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysqueSelectBoxComponent', () => {
  let component: SysqueSelectColorComponent;
  let fixture: ComponentFixture<SysqueSelectColorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueSelectColorComponent, MockComponent(DxSelectBoxComponent)],
      imports: [ CommonModule],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueSelectColorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit', () => {
    const spy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged(null);
    expect(spy).toHaveBeenLastCalledWith(null);
  });
});
