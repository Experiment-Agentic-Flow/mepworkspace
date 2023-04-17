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
      takeoffMeasure$: of(),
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

  const setupFixture = () => {
    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    return { fixture, component };
  };

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should add the measure form to the provided takeoffForm', () => {
    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    const spyAddControl = spyOn(component.takeoffForm, 'addControl');
    fixture.detectChanges();

    expect(spyAddControl).toHaveBeenCalledWith('takeoffMeasure', component.measureForm, { emitEvent: false });
  });

  describe('Measure Type Control', () => {
    describe('Value Changes', () => {
      it('should update the form value when state changes, without emitting a value change event', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffSubject = new Subject<ActiveTakeoff>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffSubject.asObservable();

        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.takeoffForm = new FormGroup({});
        fixture.detectChanges();
        const setValueSpy = spyOn(component.measureForm.controls.measureType, 'setValue').and.callThrough();
        takeoffSubject.next(<any>{ measureType: ItemMeasureType.Length });
        
        expect(setValueSpy).toHaveBeenCalledWith(ItemMeasureType.Length, { emitEvent: false});
        expect(component.measureForm.controls.measureType.value).toEqual(ItemMeasureType.Length);
      });

      it('should update the measure type value in state when the form value is changed', () => {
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

    describe('Visibility', () => {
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
    });

    describe('Read only', () => {
      [
        { initialReadOnlyState: false, updatedReadOnlyState: true },
        { initialReadOnlyState: true, updatedReadOnlyState: false },
      ].forEach((testCase) => {
        it('should update the measure type control read only state as the measure readonly flag is updated ', () => {
          const isTakeoffMeasureTypeReadOnly = new Subject<boolean>();
          const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
          mockTakeoffMeasureFacade.isTakeoffMeasureTypeReadOnly$ = isTakeoffMeasureTypeReadOnly.asObservable();

          const fixture = setupFixture().fixture;
          fixture.detectChanges();

          isTakeoffMeasureTypeReadOnly.next(testCase.initialReadOnlyState);
          fixture.detectChanges();

          // Act
          isTakeoffMeasureTypeReadOnly.next(testCase.updatedReadOnlyState);
          fixture.detectChanges();

          // Assert
          const measureTypeSelect = fixture.debugElement
            .query(By.css(`[data-test-select='measureType']`))
            .injector.get(NgSelectComponent);
          expect(measureTypeSelect.readonly).toBe(testCase.updatedReadOnlyState);
        });
      });
    });
  });

  describe('Count Control', () => {
    describe('Autofocus', () => {
      it('should focus the when measure type changes to count', fakeAsync(() => {
        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.takeoffForm = new FormGroup({});

        component.countInput = <any>{ instance: { focus() {} } };
        const countFocusSpy = spyOn(component.countInput.instance, 'focus');
        component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);
        component.onMeasureTypeChange();
        tick(1000);
        expect(countFocusSpy).toHaveBeenCalled();
      }));
    });

    describe('Validation', () => {
      it('should fail validation when value is null', () => {
        const { fixture, component } = setupFixture();

        component.measureForm.controls.count.setValue(null);
        fixture.detectChanges();

        expect(component.measureForm.controls.count.valid).toBeFalse();
      });

      it('should pass validation when value is zero', () => {
        const { fixture, component } = setupFixture();

        component.measureForm.controls.count.setValue(0);
        fixture.detectChanges();

        expect(component.measureForm.controls.count.valid).toBeTrue();
      });

      it('should pass validation when value is non-zero', () => {
        const { fixture, component } = setupFixture();

        component.measureForm.controls.count.setValue(123);
        fixture.detectChanges();

        expect(component.measureForm.controls.count.valid).toBeTrue();
      });
    });

    describe('Value Changes', () => {
      it('should update the form value when state changes, without emitting a value change event', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffSubject = new Subject<ActiveTakeoff>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffSubject.asObservable();

        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.takeoffForm = new FormGroup({});
        fixture.detectChanges();
        const setValueSpy = spyOn(component.measureForm.controls.count, 'setValue').and.callThrough();

        takeoffSubject.next({ count: 1 } as any);

        expect(setValueSpy).toHaveBeenCalledWith(1, { emitEvent: false});
        expect(component.measureForm.controls.count.value).toEqual(1);
      });

      it('should update the form value when a count update is received via the command stream', () => {
        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.focusQuantityInput = () => {};
        component.takeoffForm = new FormGroup({});
        component.measureForm.controls.measureType.setValue(ItemMeasureType.Count, { emitEvent: true });
        fixture.detectChanges();

        const setCountValueSpy = spyOn(component.measureForm.controls.count, 'setValue');
        updateTakeoffCountSubject$.next({ quantity: 1 });

        expect(setCountValueSpy).toHaveBeenCalledWith(1);
      });

      it('should update the count value in state when the form value is changed', () => {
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

      it('should clear the count value in state when the control is cleared', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const spyTakeoffCountCleared = spyOn(mockTakeoffMeasureFacade, 'takeoffCountCleared');

        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.takeoffForm = new FormGroup({});
        fixture.detectChanges();

        component.onCountCleared();

        expect(spyTakeoffCountCleared).toHaveBeenCalled();
      });
    });

    describe('Visibility', () => {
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
    });

    describe('Readonly', () => {
      [
        { initialReadOnlyState: false, updatedReadOnlyState: true },
        { initialReadOnlyState: true, updatedReadOnlyState: false },
      ].forEach((testCase) => {
        it('should make the count control read only when the measure is marked as as readonly from state', () => {
          const isTakeoffMeasureTypeReadOnly = new Subject<boolean>();
          const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
          mockTakeoffMeasureFacade.isTakeoffMeasureTypeReadOnly$ = isTakeoffMeasureTypeReadOnly.asObservable();

          const fixture = setupFixture().fixture;
          fixture.detectChanges();

          isTakeoffMeasureTypeReadOnly.next(testCase.initialReadOnlyState);
          fixture.detectChanges();

          // Act
          isTakeoffMeasureTypeReadOnly.next(testCase.updatedReadOnlyState);
          fixture.detectChanges();

          // Assert
          const countInput = fixture.debugElement
            .query(By.css(`[data-test-input='count']`))
            .injector.get(DxNumberBoxComponent);
          expect(countInput.readOnly).toBe(testCase.updatedReadOnlyState);
        });
      });
    });
  });

  describe('Length Control', () => {
    describe('Autofocus', () => {
      it('should focus the correct quantity when measure type changes', fakeAsync(() => {
        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.takeoffForm = new FormGroup({});

        component.lengthInput = <any>{ instance: { focus() {} } };
        const lengthFocusSpy = spyOn(component.lengthInput.instance, 'focus');
        component.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
        component.onMeasureTypeChange();
        tick(1000);
        expect(lengthFocusSpy).toHaveBeenCalled();
      }));

      it('should focus the length quantity by default when the measure type is hidden', fakeAsync(() => {
        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.isMeasureTypeVisible = false;
        component.takeoffForm = new FormGroup({});
        fixture.detectChanges();

        tick(500);
        component.lengthInput = <any>{ instance: { focus() {} } };
        const lengthFocusSpy = spyOn(component.lengthInput.instance, 'focus');
        tick(501);

        expect(lengthFocusSpy).toHaveBeenCalled();
      }));
    });

    describe('Validation', () => {
      const setupFixture = () => {
        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.takeoffForm = new FormGroup({});
        component.measureForm.controls.length.enable();
        component.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
        return { fixture, component };
      };

      it('should fail validation when value is null', () => {
        const { fixture, component } = setupFixture();

        component.measureForm.controls.length.setValue(null);
        fixture.detectChanges();

        expect(component.measureForm.controls.length.valid).toBeFalse();
      });

      it('should pass validation when value is zero', () => {
        const { fixture, component } = setupFixture();

        component.measureForm.controls.length.setValue(0);
        fixture.detectChanges();

        expect(component.measureForm.controls.length.valid).toBeTrue();
      });

      it('should pass validation when value is non-zero', () => {
        const { fixture, component } = setupFixture();

        component.measureForm.controls.length.setValue(123);
        fixture.detectChanges();

        expect(component.measureForm.controls.length.valid).toBeTrue();
      });
    });

    describe('Value Changes', () => {
      it('should update the form value when state changes, without emitting a value change event', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffSubject = new Subject<ActiveTakeoff>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffSubject.asObservable();

        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.takeoffForm = new FormGroup({});
        fixture.detectChanges();

        const setValueSpy = spyOn(component.measureForm.controls.length, 'setValue').and.callThrough();

        takeoffSubject.next({ length: 2 } as any);

        expect(setValueSpy).toHaveBeenCalledWith(2, { emitEvent: false});
        expect(component.measureForm.controls.length.value).toEqual(2);
      });

      it('should update the form value when a length update is received via the command stream', () => {
        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.focusQuantityInput = () => {};
        component.takeoffForm = new FormGroup({});
        component.measureForm.controls.measureType.setValue(ItemMeasureType.Length, { emitEvent: true });
        fixture.detectChanges();

        const setLengthValueSpy = spyOn(component.measureForm.controls.length, 'setValue');
        updateTakeoffLengthSubject$.next({ quantity: 1 });

        expect(setLengthValueSpy).toHaveBeenCalledWith(1);
      });

      it('should update the length value in state when the form value is changed', () => {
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

      it('should clear the length value in state when the control is cleared', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const spyTakeoffLengthCleared = spyOn(mockTakeoffMeasureFacade, 'takeoffLengthCleared');

        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.takeoffForm = new FormGroup({});
        fixture.detectChanges();

        component.onLengthCleared();

        expect(spyTakeoffLengthCleared).toHaveBeenCalled();
      });
    });

    describe('Visibility', () => {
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

    describe('Readonly', () => {
      [
        { initialReadOnlyState: false, updatedReadOnlyState: true },
        { initialReadOnlyState: true, updatedReadOnlyState: false },
      ].forEach((testCase) => {
        it('should make the count control read only when the measure is marked as as readonly from state', () => {
          const isTakeoffMeasureTypeReadOnly = new Subject<boolean>();
          const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
          mockTakeoffMeasureFacade.isTakeoffMeasureTypeReadOnly$ = isTakeoffMeasureTypeReadOnly.asObservable();

          const fixture = setupFixture().fixture;
          fixture.componentInstance.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
          fixture.detectChanges();

          isTakeoffMeasureTypeReadOnly.next(testCase.initialReadOnlyState);
          fixture.detectChanges();

          // Act
          isTakeoffMeasureTypeReadOnly.next(testCase.updatedReadOnlyState);
          fixture.detectChanges();

          // Assert
          const countInput = fixture.debugElement
            .query(By.css(`[data-test-input='length']`))
            .injector.get(DxNumberBoxComponent);
          expect(countInput.readOnly).toBe(testCase.updatedReadOnlyState);
        });
      });
    });
  });
});
