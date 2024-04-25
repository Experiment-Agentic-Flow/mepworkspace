/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssignProjectParameterValuesComponent } from './assign-project-parameter-values.component';

describe('AssignProjectParameterValuesComponent', () => {
  let component: AssignProjectParameterValuesComponent;
  let fixture: ComponentFixture<AssignProjectParameterValuesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AssignProjectParameterValuesComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignProjectParameterValuesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have 6 mock values initially', () => {
    expect(component.projectParameterValues.length).toBe(6);
    expect(component.projectParameterValues[0]).toEqual({ size: 'A', value: 'Text' });
  });

  it('should update value on onParameterNameValueChange call', () => {
    const newValue = 'New Value';
    const item = { size: 'A', value: 'Text' };
    component.onParameterNameValueChange(newValue, item);
    expect(item.value).toBe(newValue);
  });

  it('should have correct importButtonValues', () => {
    const buttonValues = component.importButtonValues;
    expect(buttonValues.name).toBe('Import from Excel');
    expect(buttonValues.width).toBe('100%');
    expect(buttonValues.isBordered).toBe(false);
  });

  it('should have correct exportButtonValues', () => {
    const buttonValues = component.exportButtonValues;
    expect(buttonValues.name).toBe('Export');
    expect(buttonValues.width).toBe('100%');
    expect(buttonValues.isBordered).toBe(false);
  });

  it('should log "Button clicked" when importButtonValues.click is called', () => {
    const buttonValues = component.importButtonValues;
    const consoleSpy = jest.spyOn(console, 'log');
    buttonValues.click();
    expect(consoleSpy).toHaveBeenCalledWith('Button clicked');
  });

  it('should log "Button clicked" when exportButtonValues.click is called', () => {
    const buttonValues = component.exportButtonValues;
    const consoleSpy = jest.spyOn(console, 'log');
    buttonValues.click();
    expect(consoleSpy).toHaveBeenCalledWith('Button clicked');
  });
});
