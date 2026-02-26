/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueCheckBoxContainerComponent } from './sysque-check-box-container.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { CheckBoxConfig } from '../../models/check-box-config';
import { CommonModule } from '@angular/common';

describe('SysqueCheckBoxContainerComponent', () => {
  let component: SysqueCheckBoxContainerComponent;
  let fixture: ComponentFixture<SysqueCheckBoxContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueCheckBoxContainerComponent],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueCheckBoxContainerComponent);
    component = fixture.componentInstance;
    component.data = [];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should switch the value', () => {
    const config = CheckBoxConfig.create("test", false)
    component.onCheckBoxClicked(config);
    expect(config.checked).toBeTruthy();
  });


});
