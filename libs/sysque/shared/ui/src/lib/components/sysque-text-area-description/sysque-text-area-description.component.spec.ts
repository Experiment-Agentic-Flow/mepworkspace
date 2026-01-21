/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueTextBoxDescriptionComponent } from './sysque-text-area-description.component';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { DxTextAreaComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysqueTextBoxDescriptionComponent', () => {
  let component: SysqueTextBoxDescriptionComponent;
  let fixture: ComponentFixture<SysqueTextBoxDescriptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueTextBoxDescriptionComponent, MockComponent(DxTextAreaComponent)],
      imports: [ CommonModule ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueTextBoxDescriptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should onValueChanged', () => {
    const spy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged('test');
    expect(spy).toHaveBeenCalledWith('test');
  });

});
