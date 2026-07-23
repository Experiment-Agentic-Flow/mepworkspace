import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { Subject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { WorkPackagesService } from '@hcworkspace/fabui/work-packages/data-access';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { WpFormDetailsComponent } from './form-details.component';

describe('WpFormDetailsComponent', () => {
  let subject: WpFormDetailsComponent;
  let workPackagesServiceMock: WorkPackagesService;
  let pickListFacadeMock: PickListFacade;
  let picklistSubject: Subject<any[]>;

  beforeEach(() => {
    jest.resetAllMocks();
    picklistSubject = new Subject<any[]>();
    workPackagesServiceMock = MockService(WorkPackagesService, {
      searchWorkshops: jest.fn(),
    });
    pickListFacadeMock = MockService(PickListFacade, {
      picklist$: picklistSubject.asObservable(),
      getPickList: jest.fn(),
    });
    TestBed.configureTestingModule({
      providers: [
        { provide: WorkPackagesService, useValue: workPackagesServiceMock },
        { provide: PickListFacade, useValue: pickListFacadeMock },
      ],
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

  it('should update picklists signal when picklist$ emits named data', () => {
    picklistSubject.next([{ name: 'workpackageStatus', items: [{ value: 'Draft', label: 'Draft' }] } as any]);
    expect(subject.picklists()['workpackagestatus']).toHaveLength(1);
  });

  it('should skip picklist entries with null name', () => {
    picklistSubject.next([
      { name: null, items: [{ value: 'Draft', label: 'Draft' }] } as any,
      { name: 'workpackageStatus', items: [{ value: 'Active', label: 'Active' }] } as any,
    ]);
    expect(Object.keys(subject.picklists())).toEqual(['workpackagestatus']);
  });

  it('should handle picklist entries with null items array', () => {
    picklistSubject.next([{ name: 'workpackageStatus', items: null } as any]);
    expect(subject.picklists()['workpackagestatus']).toEqual([]);
  });

  it('should include items in statusOptions when picklist has entries', () => {
    picklistSubject.next([
      {
        name: 'workpackageStatus',
        items: [
          { value: 'Draft', label: 'Draft' },
          { value: 'Ready', label: null },
        ],
      } as any,
    ]);
    const options = subject.statusOptions();
    expect(options.some((o) => o.value === 'Draft')).toBe(true);
    expect(options.some((o) => o.value === 'Ready' && o.label === 'Ready')).toBe(true);
  });

  it('should skip items with empty or null value in buildOptions', () => {
    picklistSubject.next([
      {
        name: 'workpackageStatus',
        items: [
          { value: '', label: 'Empty' },
          { value: null, label: 'Null' },
        ],
      } as any,
    ]);
    const options = subject.statusOptions();
    // Only the leading empty option remains
    expect(options).toHaveLength(1);
    expect(options[0].value).toBe('');
  });

  it('should patch workPackage with undefined fields as null', () => {
    (subject as any).isCreating = signal(true);
    (subject as any).workPackage = signal({
      prefix: undefined,
      number: undefined,
      description: undefined,
      status: undefined,
      workshop: null,
    });
    TestBed.flushEffects();
    const val = subject.form.getRawValue();
    expect(val.prefix).toBeNull();
    expect(val.workshopId).toBeNull();
  });

  it('should have statusIsReady as false by default', () => {
    expect(subject.statusIsReady()).toBe(false);
  });

  it('should set statusIsReady to true and make workshopId required when status is set to Ready', () => {
    const validityChangeSpy = jest.spyOn(subject.validityChange, 'emit');
    subject.form.controls.status.setValue('Ready');
    expect(subject.statusIsReady()).toBe(true);
    expect(subject.form.controls.workshopId.hasError('required')).toBe(true);
    expect(validityChangeSpy).toHaveBeenCalledWith(false);
  });

  it('should remove workshopId required and set statusIsReady to false when status changes from Ready to Draft', () => {
    subject.form.controls.status.setValue('Ready');
    subject.form.controls.status.setValue('Draft');
    expect(subject.statusIsReady()).toBe(false);
    expect(subject.form.controls.workshopId.hasError('required')).toBe(false);
  });

  it('should be case-insensitive when evaluating Ready status', () => {
    subject.form.controls.status.setValue('READY');
    expect(subject.statusIsReady()).toBe(true);
    subject.form.controls.status.setValue('ready');
    expect(subject.statusIsReady()).toBe(true);
  });

  it('should make workshopId required via workPackage effect when status is Ready', () => {
    (subject as any).isCreating = signal(false);
    (subject as any).workPackage = signal({
      prefix: 'WP',
      number: 1,
      description: null,
      status: 'Ready',
      workshop: null,
    });
    TestBed.flushEffects();
    expect(subject.statusIsReady()).toBe(true);
    expect(subject.form.controls.workshopId.hasError('required')).toBe(true);
  });

  it('should not make workshopId required via workPackage effect when status is not Ready', () => {
    (subject as any).isCreating = signal(false);
    (subject as any).workPackage = signal({
      prefix: 'WP',
      number: 1,
      description: null,
      status: 'Draft',
      workshop: null,
    });
    TestBed.flushEffects();
    expect(subject.statusIsReady()).toBe(false);
    expect(subject.form.controls.workshopId.hasError('required')).toBe(false);
  });

  describe('touched output', () => {
    it('should emit touched once when form becomes dirty and value changes', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.markAsDirty();
      subject.form.controls.description.setValue('some text');
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not emit touched when value changes without form being dirty', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.controls.description.setValue('some text');
      expect(spy).not.toHaveBeenCalled();
    });

    it('should emit touched only once across multiple dirty value changes', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.markAsDirty();
      subject.form.controls.description.setValue('first');
      subject.form.controls.description.setValue('second');
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should reset touched tracking when workPackage changes', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.markAsDirty();
      subject.form.controls.description.setValue('first interaction');
      expect(spy).toHaveBeenCalledTimes(1);

      (subject as any).isCreating = signal(false);
      (subject as any).workPackage = signal({
        id: 'wp-2',
        prefix: 'WP',
        number: 2,
        description: null,
        status: 'Draft',
        workshop: null,
      });
      TestBed.flushEffects();

      subject.form.markAsDirty();
      subject.form.controls.description.setValue('second interaction');
      expect(spy).toHaveBeenCalledTimes(2);
    });
  });
});
