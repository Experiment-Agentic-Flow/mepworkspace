/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueToggleButtonComponent } from './sysque-switch-button.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysqueToggleButtonComponent', () => {
  let component: SysqueToggleButtonComponent;
  let fixture: ComponentFixture<SysqueToggleButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueToggleButtonComponent],
      imports: [ CommonModule, FormsModule ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueToggleButtonComponent);
    component = fixture.componentInstance;
    component.buttonInfo = {
      title: 'title',
      enabled: true,
      labelForEnabled: 'On',
      labelForDisabled: 'Off',
      hasOptionButton: true
    };
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it("should create item SysqueSwitchButtonVM in ngOnInit", () => {
    component.ngOnInit();
    expect(component.buttonInfo).toEqual({
      title: 'title',
      enabled: true,
      labelForEnabled: 'On',
      labelForDisabled: 'Off',
      hasOptionButton: true
    });
  });

  it('should emit optionButtonClicked', () => {
    jest.spyOn(component.optionButtonClicked, 'emit');
    component.onOptionButtonClick();
    expect(component.optionButtonClicked.emit).toHaveBeenCalled();
  });

  it('should emit switchClicked', () => {
    jest.spyOn(component.switchClicked, 'emit');
    component.onSwitchClick({} as any);
    expect(component.switchClicked.emit).toHaveBeenCalled();
  });
});
