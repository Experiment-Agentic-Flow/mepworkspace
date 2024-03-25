/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueDropdownServiceTypeComponent } from './sysque-dropdown-service-type.component';

describe('SysqueDropdownServiceTypeComponent', () => {
  let component: SysqueDropdownServiceTypeComponent;
  let fixture: ComponentFixture<SysqueDropdownServiceTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueDropdownServiceTypeComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueDropdownServiceTypeComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit onclick event when the button is clicked', () => {
    jest.spyOn(component.getService, 'emit');
    component.onClick();
    expect(component.getService.emit).toHaveBeenCalled();
  });

  it('should emit onValueChanged event when the value is changed', () => {
    jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged("test");
    expect(component.valueChanged.emit).toHaveBeenCalledWith("test");
  });

});
