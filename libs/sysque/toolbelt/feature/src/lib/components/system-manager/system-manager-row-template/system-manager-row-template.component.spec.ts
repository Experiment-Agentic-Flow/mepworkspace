/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemManagerRowTemplateComponent } from './system-manager-row-template.component';
import { SystemManagerRowVm } from '../../../models/system-manager-row-vm';

describe('SystemManagerRowComponent', () => {
  let component: SystemManagerRowTemplateComponent;
  let fixture: ComponentFixture<SystemManagerRowTemplateComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SystemManagerRowTemplateComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemManagerRowTemplateComponent);
    component = fixture.componentInstance;
    component.rowVm = new SystemManagerRowVm('1', 'Shape1', true, 'System1', '1');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit checkedChange event when onCheckedChange is called with event.detail as true', () => {
    const spy = jest.spyOn(component.checkedChange, 'emit');
    const event = { detail: true };
    component.onCheckedChange(event);
    expect(spy).toHaveBeenCalledWith('System1');
  });

  it('should not emit checkedChange event when onCheckedChange is called with event.detail as false', () => {
    const spy = jest.spyOn(component.checkedChange, 'emit');
    const event = { detail: false };
    component.onCheckedChange(event);
    expect(spy).not.toHaveBeenCalled();
  });
});
