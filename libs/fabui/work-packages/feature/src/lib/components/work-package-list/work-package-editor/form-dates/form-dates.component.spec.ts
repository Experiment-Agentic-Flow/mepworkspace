import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { WpFormDatesComponent } from './form-dates.component';

describe('WpFormDatesComponent', () => {
  let subject: WpFormDatesComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    subject = TestBed.runInInjectionContext(() => new WpFormDatesComponent());
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should emit valueChange and validityChange when form values change', () => {
    const valueChangeSpy = jest.spyOn(subject.valueChange, 'emit');
    const validityChangeSpy = jest.spyOn(subject.validityChange, 'emit');

    subject.form.setValue({ dueDate: '2025-01-01', vdcDueDate: '2025-02-01', fabricationStartDate: '2025-03-01' });

    expect(valueChangeSpy).toHaveBeenCalledWith({
      dueDate: '2025-01-01',
      vdcDueDate: '2025-02-01',
      fabricationStartDate: '2025-03-01',
    });
    expect(validityChangeSpy).toHaveBeenCalled();
  });

  it('should emit null values when form fields are cleared', () => {
    const valueChangeSpy = jest.spyOn(subject.valueChange, 'emit');
    subject.form.setValue({ dueDate: null, vdcDueDate: null, fabricationStartDate: null });
    expect(valueChangeSpy).toHaveBeenCalledWith({ dueDate: null, vdcDueDate: null, fabricationStartDate: null });
  });

  it('should patch form from workPackage input via effect when wp is provided', () => {
    const validityChangeSpy = jest.spyOn(subject.validityChange, 'emit');
    (subject as any).workPackage = signal({
      dueDate: '2025-06-01',
      vdcDueDate: '2025-07-01',
      fabricationStartDate: '2025-08-01',
    });
    TestBed.flushEffects();
    expect(subject.form.getRawValue().dueDate).toBe('2025-06-01');
    expect(validityChangeSpy).toHaveBeenCalled();
  });

  it('should early return in effect when workPackage is null', () => {
    (subject as any).workPackage = signal(null);
    TestBed.flushEffects();
    expect(subject.form.getRawValue().dueDate).toBeNull();
  });

  it('should fall back to null for undefined date fields in workPackage', () => {
    const validityChangeSpy = jest.spyOn(subject.validityChange, 'emit');
    (subject as any).workPackage = signal({ dueDate: undefined, vdcDueDate: undefined, fabricationStartDate: undefined });
    TestBed.flushEffects();
    expect(subject.form.getRawValue().dueDate).toBeNull();
    expect(subject.form.getRawValue().vdcDueDate).toBeNull();
    expect(subject.form.getRawValue().fabricationStartDate).toBeNull();
    expect(validityChangeSpy).toHaveBeenCalled();
  });
});
