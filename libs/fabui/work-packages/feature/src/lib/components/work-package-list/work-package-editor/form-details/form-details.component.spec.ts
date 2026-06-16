import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { MockService } from 'ng-mocks';
import { WorkPackagesService } from '@hcworkspace/fabui/work-packages/data-access';
import { WpFormDetailsComponent } from './form-details.component';

describe('WpFormDetailsComponent', () => {
  let subject: WpFormDetailsComponent;
  let workPackagesServiceMock: WorkPackagesService;

  beforeEach(() => {
    jest.resetAllMocks();
    workPackagesServiceMock = MockService(WorkPackagesService, {
      searchWorkshops: jest.fn(),
    });
    TestBed.configureTestingModule({
      providers: [{ provide: WorkPackagesService, useValue: workPackagesServiceMock }],
    });
    subject = TestBed.runInInjectionContext(() => new WpFormDetailsComponent());
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should emit valueChange and validityChange when form values change', () => {
    const valueChangeSpy = jest.spyOn(subject.valueChange, 'emit');
    const validityChangeSpy = jest.spyOn(subject.validityChange, 'emit');

    subject.form.controls.prefix.setValue('WP');
    subject.form.controls.status.setValue('Draft');

    expect(valueChangeSpy).toHaveBeenCalled();
    expect(validityChangeSpy).toHaveBeenCalled();
  });

  it('should emit validityChange on markAllAsTouched', () => {
    const validityChangeSpy = jest.spyOn(subject.validityChange, 'emit');
    subject.markAllAsTouched();
    expect(subject.form.touched).toBe(true);
    expect(validityChangeSpy).toHaveBeenCalledWith(subject.form.valid);
  });

  it('should include workshopId.id in emitted value when workshopId is set', () => {
    const valueChangeSpy = jest.spyOn(subject.valueChange, 'emit');
    subject.form.controls.workshopId.setValue({ id: 'ws-1', name: 'Workshop A' } as any);
    expect(valueChangeSpy).toHaveBeenCalledWith(expect.objectContaining({ workshopId: 'ws-1' }));
  });

  it('should include null workshopId in emitted value when workshopId is null', () => {
    const valueChangeSpy = jest.spyOn(subject.valueChange, 'emit');
    subject.form.controls.workshopId.setValue(null);
    expect(valueChangeSpy).toHaveBeenCalledWith(expect.objectContaining({ workshopId: null }));
  });

  it('should expose statusOptions as a non-empty computed array', () => {
    expect(subject.statusOptions().length).toBeGreaterThan(0);
    expect(subject.statusOptions()[0]).toHaveProperty('label');
    expect(subject.statusOptions()[0]).toHaveProperty('value');
  });

  it('should disable prefix and number controls when not creating via effect', () => {
    (subject as any).isCreating = signal(false);
    TestBed.flushEffects();
    expect(subject.form.controls.prefix.disabled).toBe(true);
    expect(subject.form.controls.number.disabled).toBe(true);
  });

  it('should enable prefix and number controls when creating via effect', () => {
    (subject as any).isCreating = signal(true);
    TestBed.flushEffects();
    expect(subject.form.controls.prefix.enabled).toBe(true);
    expect(subject.form.controls.number.enabled).toBe(true);
  });

  it('should patch form from workPackage input via effect', () => {
    const validityChangeSpy = jest.spyOn(subject.validityChange, 'emit');
    (subject as any).isCreating = signal(true);
    (subject as any).workPackage = signal({
      prefix: 'WP',
      number: 42,
      description: 'Test description',
      status: 'Draft',
      workshop: { id: 'ws-1', name: 'Workshop A' },
    });
    TestBed.flushEffects();
    expect(subject.form.getRawValue().prefix).toBe('WP');
    expect(subject.form.getRawValue().number).toBe(42);
    expect(validityChangeSpy).toHaveBeenCalled();
  });

  it('should early return in workPackage effect when workPackage is null', () => {
    (subject as any).isCreating = signal(true);
    (subject as any).workPackage = signal(null);
    TestBed.flushEffects();
    expect(subject.form.getRawValue().prefix).toBeNull();
  });
});
