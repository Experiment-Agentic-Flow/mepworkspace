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

    // Form receives UTC datetime strings from FabuiModusWcDate
    subject.form.setValue({
      dueDate: '2025-01-01T00:00:00.000Z',
      vdcDueDate: '2025-02-01T00:00:00.000Z',
      fabricationStartDate: '2025-03-01T00:00:00.000Z',
    });

    // Component extracts date-only and emits date-only strings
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
    (subject as any).workPackage = signal({
      dueDate: undefined,
      vdcDueDate: undefined,
      fabricationStartDate: undefined,
    });
    TestBed.flushEffects();
    expect(subject.form.getRawValue().dueDate).toBeNull();
    expect(subject.form.getRawValue().vdcDueDate).toBeNull();
    expect(subject.form.getRawValue().fabricationStartDate).toBeNull();
    expect(validityChangeSpy).toHaveBeenCalled();
  });

  it('should not require dueDate when statusIsReady is false by default', () => {
    expect(subject.form.controls.dueDate.hasError('required')).toBe(false);
    expect(subject.form.valid).toBe(true);
  });

  it('should make dueDate required and emit false validity when statusIsReady becomes true', () => {
    const validityChangeSpy = jest.spyOn(subject.validityChange, 'emit');
    (subject as any).statusIsReady = signal(true);
    TestBed.flushEffects();
    expect(subject.form.controls.dueDate.hasError('required')).toBe(true);
    expect(subject.form.valid).toBe(false);
    expect(validityChangeSpy).toHaveBeenCalledWith(false);
  });

  it('should remove dueDate required when statusIsReady changes back to false', () => {
    const readySignal = signal(false);
    (subject as any).statusIsReady = readySignal;
    TestBed.flushEffects();
    readySignal.set(true);
    TestBed.flushEffects();
    expect(subject.form.controls.dueDate.hasError('required')).toBe(true);
    readySignal.set(false);
    TestBed.flushEffects();
    expect(subject.form.controls.dueDate.hasError('required')).toBe(false);
    expect(subject.form.valid).toBe(true);
  });

  describe('touched output', () => {
    it('should emit touched once when form becomes dirty and value changes', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.markAsDirty();
      subject.form.setValue({ dueDate: '2025-01-01T00:00:00.000Z', vdcDueDate: null, fabricationStartDate: null });
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not emit touched when value changes without form being dirty', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.setValue({ dueDate: '2025-01-01T00:00:00.000Z', vdcDueDate: null, fabricationStartDate: null });
      expect(spy).not.toHaveBeenCalled();
    });

    it('should emit touched only once across multiple dirty value changes', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.markAsDirty();
      subject.form.setValue({ dueDate: '2025-01-01T00:00:00.000Z', vdcDueDate: null, fabricationStartDate: null });
      subject.form.setValue({ dueDate: '2025-06-01T00:00:00.000Z', vdcDueDate: null, fabricationStartDate: null });
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should reset touched tracking when workPackage changes', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.markAsDirty();
      subject.form.setValue({ dueDate: '2025-01-01T00:00:00.000Z', vdcDueDate: null, fabricationStartDate: null });
      expect(spy).toHaveBeenCalledTimes(1);

      (subject as any).workPackage = signal({ dueDate: '2025-03-01', vdcDueDate: null, fabricationStartDate: null });
      TestBed.flushEffects();

      subject.form.markAsDirty();
      subject.form.setValue({ dueDate: '2025-06-01T00:00:00.000Z', vdcDueDate: null, fabricationStartDate: null });
      expect(spy).toHaveBeenCalledTimes(2);
    });
  });
});
