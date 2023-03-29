import { Component, Input } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMeasureFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { ClearButtonDirective } from '@hcworkspace/shared/legacy/ui';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxNumberBoxComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { TakeoffMeasureComponent } from './takeoff-measure.component';

//To stop warnings in the console when running tests
@Component({ selector: 'ng-option', template: '' })
class NgOptionStub {
  @Input() value;
}

describe('TakeoffMeasureComponent', () => {
  const updateTakeoffCountSubject$ = new Subject<{ quantity: number }>();
  const updateTakeoffLengthSubject$ = new Subject<{ quantity: number }>();

  beforeEach(waitForAsync(() => {
    const mockTakeoffMeasureFacade = MockService(TakeoffMeasureFacade, {
      activeTakeoff$: of(),
      countUpdated: (x) => {},
      lengthUpdated: (x) => {},
      isTakeoffMeasureTypeReadOnly$: of(false),
      measureTypeSelected: (x) => {},
      updateTakeoffCount$: updateTakeoffCountSubject$.asObservable(),
      updateTakeoffLength$: updateTakeoffLengthSubject$.asObservable(),
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
      declarations: [
        TakeoffMeasureComponent,
        MockComponent(DxNumberBoxComponent),
        MockDirective(ClearButtonDirective),
        MockComponent(NgSelectComponent),
        NgOptionStub,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TakeoffMeasureFacade, useFactory: () => mockTakeoffMeasureFacade },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should configure takeoffForm correctly', () => {
    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    const spyAddControl = spyOn(component.takeoffForm, 'addControl');
    fixture.detectChanges();

    expect(spyAddControl).toHaveBeenCalledWith('takeoffMeasure', component.measureForm, { emitEvent: false });
  });

  describe('updateFormOnTakeoffChange()', () => {
    it('should update form controls with incoming takeoff values', () => {
      const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      const takeoffSubject = new Subject<ActiveTakeoff>();
      mockTakeoffMeasureFacade.activeTakeoff$ = takeoffSubject.asObservable();

      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      takeoffSubject.next(<any>{ measureType: ItemMeasureType.Length, count: 1, length: 2 });

      expect(component.measureForm.controls.measureType.value).toEqual(ItemMeasureType.Length);
      expect(component.measureForm.controls.count.value).toEqual(1);
      expect(component.measureForm.controls.length.value).toEqual(2);
    });

    it('should disable measure type control if isTakeoffMeasureTypeReadOnly$ emits true', () => {
      const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      const isTakeoffMeasureTypeReadOnly = new Subject<boolean>();
      mockTakeoffMeasureFacade.isTakeoffMeasureTypeReadOnly$ = isTakeoffMeasureTypeReadOnly.asObservable();

      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      isTakeoffMeasureTypeReadOnly.next(true);

      expect(component.measureForm.controls.measureType.disabled).toEqual(true);
    });

    it('should enable measure type control if isTakeoffMeasureTypeReadOnly$ emits false', () => {
      const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      const isTakeoffMeasureTypeReadOnly = new Subject<boolean>();
      mockTakeoffMeasureFacade.isTakeoffMeasureTypeReadOnly$ = isTakeoffMeasureTypeReadOnly.asObservable();

      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      isTakeoffMeasureTypeReadOnly.next(false);

      expect(component.measureForm.controls.measureType.enabled).toEqual(true);
    });
  });

  describe('updateTakeoffOnFormEdits()', () => {
    it('should call countUpdated on the takeoffMeasureFacade when the count is updated', () => {
      const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      spyOn(mockTakeoffMeasureFacade, 'countUpdated');
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.count.setValue(4, { emitEvent: true });

      expect(mockTakeoffMeasureFacade.countUpdated).toHaveBeenCalledWith(4);
    });

    it('should call lengthUpdated on the takeoffMeasureFacade when the length is updated', () => {
      const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      spyOn(mockTakeoffMeasureFacade, 'lengthUpdated');
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.length.setValue(52.4, { emitEvent: true });

      expect(mockTakeoffMeasureFacade.lengthUpdated).toHaveBeenCalledWith(52.4);
    });

    it('should call measureTypeSelected on the takeoffMeasureFacade when the measureType is updated', () => {
      const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      spyOn(mockTakeoffMeasureFacade, 'measureTypeSelected');
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Length, { emitEvent: true });

      expect(mockTakeoffMeasureFacade.measureTypeSelected).toHaveBeenCalledWith(ItemMeasureType.Length);
    });
  });

  it('should focus the quantity when onMeasureTypeChange() is fired', fakeAsync(() => {
    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});

    component.countInput = <any>{ instance: { focus() {} } };
    const countFocusSpy = spyOn(component.countInput.instance, 'focus');
    component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);
    component.onMeasureTypeChange();
    tick(1000);
    expect(countFocusSpy).toHaveBeenCalled();

    component.lengthInput = <any>{ instance: { focus() {} } };
    const lengthFocusSpy = spyOn(component.lengthInput.instance, 'focus');
    component.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
    component.onMeasureTypeChange();
    tick(1000);
    expect(lengthFocusSpy).toHaveBeenCalled();
  }));

  it('should clear the count in state when onCountCleared() is fired', () => {
    const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
    const spyTakeoffCountCleared = spyOn(mockTakeoffMeasureFacade, 'takeoffCountCleared');

    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    fixture.detectChanges();

    component.onCountCleared();

    expect(spyTakeoffCountCleared).toHaveBeenCalled();
  });

  it('should clear the length in state when onLengthCleared() is fired', () => {
    const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
    const spyTakeoffLengthCleared = spyOn(mockTakeoffMeasureFacade, 'takeoffLengthCleared');

    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    fixture.detectChanges();

    component.onLengthCleared();

    expect(spyTakeoffLengthCleared).toHaveBeenCalled();
  });

  describe('Count Validation', () => {
    it('should disable validation by default', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});

      expect(component.isValidationEnabled).toBeFalse();
    });

    it('should NOT fail validation when value is null', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.isValidationEnabled = true;
      component.takeoffForm = new FormGroup({});

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);
      component.measureForm.controls.count.setValue(null);
      setTouchedPropertyHelper(component.measureForm.controls.count);
      fixture.detectChanges();

      const error = fixture.debugElement.query(By.css(`[data-test-error='count']`));

      expect(error).not.toBeNull();
    });

    it('should fail validation when value is null', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.isValidationEnabled = true;
      component.takeoffForm = new FormGroup({});

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);
      component.measureForm.controls.count.setValue(null);
      setTouchedPropertyHelper(component.measureForm.controls.count);
      fixture.detectChanges();

      const error = fixture.debugElement.query(By.css(`[data-test-error='count']`));

      expect(error).not.toBeNull();
    });

    it('should pass validation when value is zero', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.isValidationEnabled = true;
      component.takeoffForm = new FormGroup({});

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);
      component.measureForm.controls.count.setValue(0);
      setTouchedPropertyHelper(component.measureForm.controls.count);
      fixture.detectChanges();

      const error = fixture.debugElement.query(By.css(`[data-test-error='count']`));

      expect(error).toBeNull();
    });

    it('should pass validation when value is non-zero', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);
      component.measureForm.controls.count.setValue(123);
      setTouchedPropertyHelper(component.measureForm.controls.count);
      fixture.detectChanges();

      const error = fixture.debugElement.query(By.css(`[data-test-error='count']`));

      expect(error).toBeNull();
    });
  });

  describe('Length Validation', () => {
    it('should fail validation when value is null', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.isValidationEnabled = true;
      component.takeoffForm = new FormGroup({});

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
      component.measureForm.controls.length.setValue(null);
      setTouchedPropertyHelper(component.measureForm.controls.length);
      fixture.detectChanges();

      const error = fixture.debugElement.query(By.css(`[data-test-error='length']`));

      expect(error).not.toBeNull();
    });

    it('should pass validation when value is zero', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.isValidationEnabled = true;
      component.takeoffForm = new FormGroup({});

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
      component.measureForm.controls.length.setValue(0);
      setTouchedPropertyHelper(component.measureForm.controls.length);
      fixture.detectChanges();

      const error = fixture.debugElement.query(By.css(`[data-test-error='length']`));

      expect(error).toBeNull();
    });

    it('should pass validation when value is non-zero', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.isValidationEnabled = true;
      component.takeoffForm = new FormGroup({});

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
      component.measureForm.controls.length.setValue(123);
      setTouchedPropertyHelper(component.measureForm.controls.length);
      fixture.detectChanges();

      const error = fixture.debugElement.query(By.css(`[data-test-error='length']`));

      expect(error).toBeNull();
    });
  });

  describe('Update on form edits', () => {
    it('should call countUpdated from facade when count control value changes', () => {
      const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      const countUpdateSpy = spyOn(takeoffMeasureFacade, 'countUpdated');
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.count.setValue(3);
      fixture.detectChanges();

      expect(countUpdateSpy).toHaveBeenCalledWith(3);
    });

    it('should call lengthUpdated from facade when length control value changes', () => {
      const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      const lengthpdateSpy = spyOn(takeoffMeasureFacade, 'lengthUpdated');
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.length.setValue(5);
      fixture.detectChanges();

      expect(lengthpdateSpy).toHaveBeenCalledWith(5);
    });

    it('should call measureTypeSelected from facade when measureType control value changes', () => {
      const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      const measureTypeSpy = spyOn(takeoffMeasureFacade, 'measureTypeSelected');
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      fixture.detectChanges();

      component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);
      fixture.detectChanges();

      expect(measureTypeSpy).toHaveBeenCalledWith(ItemMeasureType.Count);
    });
  });

  describe('Takeoff count changes', () => {
    it('should set the count input when the takeoff count changes if quantity is above 0', fakeAsync(async () => {
      const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      spyOn(takeoffMeasureFacade, 'takeoffCountCleared');
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.focusQuantityInput = () => {};
      component.takeoffForm = new FormGroup({});
      component.measureForm.controls.measureType.setValue(ItemMeasureType.Count, { emitEvent: true });
      fixture.detectChanges();

      updateTakeoffCountSubject$.next({ quantity: 1 });

      expect(component.countInput.value).toEqual(1);
      expect(takeoffMeasureFacade.takeoffCountCleared).not.toHaveBeenCalled();
    }));

    it('should clear the takeoff count when quantity is 0', fakeAsync(async () => {
      const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      spyOn(takeoffMeasureFacade, 'takeoffCountCleared');
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.focusQuantityInput = () => {};
      component.takeoffForm = new FormGroup({});
      component.measureForm.controls.measureType.setValue(ItemMeasureType.Count, { emitEvent: true });
      fixture.detectChanges();

      updateTakeoffCountSubject$.next({ quantity: 0 });

      expect(takeoffMeasureFacade.takeoffCountCleared).toHaveBeenCalled();
    }));
  });

  describe('Takeoff length changes', () => {
    it('should set the length input when the takeoff length changes', fakeAsync(async () => {
      const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      spyOn(takeoffMeasureFacade, 'takeoffLengthCleared');
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.focusQuantityInput = () => {};
      component.takeoffForm = new FormGroup({});
      component.measureForm.controls.measureType.setValue(ItemMeasureType.Length, { emitEvent: true });
      fixture.detectChanges();

      updateTakeoffLengthSubject$.next({ quantity: 1 });

      expect(component.lengthInput.value).toEqual(1);
      expect(takeoffMeasureFacade.takeoffLengthCleared).not.toHaveBeenCalled();
    }));

    it('should clear the takeoff length when quantity is 0 and the current length input > 0', fakeAsync(async () => {
      const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      spyOn(takeoffMeasureFacade, 'takeoffLengthCleared');
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.focusQuantityInput = () => {};
      component.takeoffForm = new FormGroup({});
      component.measureForm.controls.measureType.setValue(ItemMeasureType.Length, { emitEvent: true });
      fixture.detectChanges();
      component.lengthInput.value = 5;

      updateTakeoffLengthSubject$.next({ quantity: 0 });

      expect(takeoffMeasureFacade.takeoffLengthCleared).toHaveBeenCalled();
    }));

    it('should clear the takeoff length when quantity is 0 and the current length input value is null', fakeAsync(async () => {
      const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      spyOn(takeoffMeasureFacade, 'takeoffLengthCleared');
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.focusQuantityInput = () => {};
      component.takeoffForm = new FormGroup({});
      component.measureForm.controls.measureType.setValue(ItemMeasureType.Length, { emitEvent: true });
      fixture.detectChanges();
      component.lengthInput.value = null;

      updateTakeoffLengthSubject$.next({ quantity: 0 });

      expect(takeoffMeasureFacade.takeoffLengthCleared).toHaveBeenCalled();
    }));

    it('should not clear the takeoff length when quantity is 0 and the current length input is also 0', fakeAsync(async () => {
      const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      spyOn(takeoffMeasureFacade, 'takeoffLengthCleared');
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.focusQuantityInput = () => {};
      component.takeoffForm = new FormGroup({});
      component.measureForm.controls.measureType.setValue(ItemMeasureType.Length, { emitEvent: true });
      fixture.detectChanges();
      component.lengthInput.value = 0;

      updateTakeoffLengthSubject$.next({ quantity: 0 });
      expect(takeoffMeasureFacade.takeoffLengthCleared).not.toHaveBeenCalled();
    }));
  });

  describe('Control visibility', () => {
    it('should show the Measure Type selector when isMeasureTypeVisible is true', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      component.isMeasureTypeVisible = true;
      fixture.detectChanges();

      const measureTypeDiv = fixture.debugElement.query(By.css('.measure-type-div'));

      expect(measureTypeDiv).not.toBeNull();
    });

    it('should hide the Measure Type selector when isMeasureTypeVisible is false', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      component.isMeasureTypeVisible = false;
      fixture.detectChanges();

      const measureTypeDiv = fixture.debugElement.query(By.css('.measure-type-div'));

      expect(measureTypeDiv).toBeNull();
    });

    it('should show the Count control when isMeasureTypeVisible is false, regardless of measure type value', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      component.isMeasureTypeVisible = false;
      component.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
      fixture.detectChanges();

      const measureTypeDiv = fixture.debugElement.query(By.css('.count-div'));

      expect(measureTypeDiv).not.toBeNull();
    });

    it('should show the Length control when isMeasureTypeVisible is false, regardless of measure type value', () => {
      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
      component.isMeasureTypeVisible = false;
      component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);
      fixture.detectChanges();

      const measureTypeDiv = fixture.debugElement.query(By.css('.length-div'));

      expect(measureTypeDiv).not.toBeNull();
    });
  });

  function setTouchedPropertyHelper(object: any) {
    Object.defineProperty(object, 'touched', { value: true });
  }
});
