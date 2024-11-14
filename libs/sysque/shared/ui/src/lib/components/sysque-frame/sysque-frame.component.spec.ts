/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysQuePopupComponent } from './sysque-frame.component';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('SysQuePopupComponent', () => {
  let component: SysQuePopupComponent;
  let fixture: ComponentFixture<SysQuePopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysQuePopupComponent],
      imports: [ CommonModule ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysQuePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });
});
