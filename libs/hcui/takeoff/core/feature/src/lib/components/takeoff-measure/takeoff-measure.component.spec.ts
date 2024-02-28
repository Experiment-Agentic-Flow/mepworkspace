import { Component, Input } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMeasureFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { ClearButtonDirective } from '@hcworkspace/shared/legacy/ui';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxNumberBoxComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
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
      takeoffMeasure$: EMPTY,
      isInEditMode$: EMPTY,
      isInLinkingMode$: EMPTY,
      countUpdated: (x) => {},
      lengthUpdated: (x) => {},
      isTakeoffMeasureReadOnly$: of(false),
      measureTypeSelected: (x) => {},
      updateTakeoffCount$: updateTakeoffCountSubject$.asObservable(),
      updateTakeoffLength$: updateTakeoffLengthSubject$.asObservable(),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        FormsModule, ReactiveFormsModule
      ],
      declarations: [
        TakeoffMeasureComponent,
        MockComponent(DxNumberBoxComponent),
        MockDirective(ClearButtonDirective),
        MockComponent(NgSelectComponent),
        NgOptionStub,
      ],
      providers: [
        { provide: TakeoffMeasureFacade, useFactory: () => mockTakeoffMeasureFacade },
      ],
    })
      .overrideComponent(TakeoffMeasureComponent, {
        set: {
          providers: [
            {
              provide: TakeoffMeasureFacade,
              useFactory: () => mockTakeoffMeasureFacade,
            },
          ],
        },
      })
      .compileComponents();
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

  it('should add the measure form to the provided takeoffForm and emit events', () => {
    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    const spyAddControl = spyOn(component.takeoffForm, 'addControl');
    fixture.detectChanges();

    expect(spyAddControl).toHaveBeenCalledWith('takeoffMeasure', component.measureForm);
  });

  describe('updateFormValuesOnStateChange', () => {
    it('should set errors to null if the form is valid and not in edit mode', () => {
      const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      const takeoffSubject = new Subject<ActiveTakeoff>();
      mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffSubject.asObservable();
      mockTakeoffMeasureFacade.isInEditMode$ = of(false);

      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
     
      fixture.detectChanges();

      spyOn(component.measureForm, 'setErrors');
      takeoffSubject.next(<any>{ measureType: ItemMeasureType.Length, count: 5, length: 5 });

      expect(component.measureForm.setErrors).toHaveBeenCalledWith(null);
    });

    it('should not set errors to null if the form is not valid and not in edit mode', () => {
      const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      const takeoffSubject = new Subject<ActiveTakeoff>();
      mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffSubject.asObservable();
      mockTakeoffMeasureFacade.isInEditMode$ = of(false);

      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
     
      fixture.detectChanges();

      spyOn(component.measureForm, 'setErrors');
      takeoffSubject.next(<any>{ measureType: ItemMeasureType.Length});

      expect(component.measureForm.setErrors).not.toHaveBeenCalled();    
    });

    it('should not set errors to null if the form is valid and in edit mode', () => {
      const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
      const takeoffSubject = new Subject<ActiveTakeoff>();
      mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffSubject.asObservable();
      mockTakeoffMeasureFacade.isInEditMode$ = of(true);

      const fixture = TestBed.createComponent(TakeoffMeasureComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup({});
     
      fixture.detectChanges();

      spyOn(component.measureForm, 'setErrors');
      takeoffSubject.next(<any>{ measureType: ItemMeasureType.Length, count: 5, length: 5 });

      expect(component.measureForm.setErrors).not.toHaveBeenCalled();
    });
  });


  describe('Measure Type Control', () => {
    describe('Value Changes', () => {
      it('should update the form value when state changes, without emitting a value change event', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffSubject = new Subject<ActiveTakeoff>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffSubject.asObservable();
        mockTakeoffMeasureFacade.isInEditMode$ = of(true);

        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.takeoffForm = new FormGroup({});
        fixture.detectChanges();
        const setValueSpy = spyOn(component.measureForm.controls.measureType, 'setValue').and.callThrough();
        takeoffSubject.next(<any>{ measureType: ItemMeasureType.Length });

        expect(setValueSpy).toHaveBeenCalledWith(ItemMeasureType.Length, { emitEvent: false });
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
          const isTakeoffMeasureReadOnly = new Subject<boolean>();
          const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
          mockTakeoffMeasureFacade.isTakeoffMeasureReadOnly$ = isTakeoffMeasureReadOnly.asObservable();

          const fixture = setupFixture().fixture;
          fixture.detectChanges();

          isTakeoffMeasureReadOnly.next(testCase.initialReadOnlyState);
          fixture.detectChanges();

          // Act
          isTakeoffMeasureReadOnly.next(testCase.updatedReadOnlyState);
          fixture.detectChanges();

          // Assert
          const measureTypeSelect = fixture.debugElement
            .query(By.css(`[data-test-select='measureType']`))
            .injector.get(NgSelectComponent);
          expect(measureTypeSelect.readonly).toBe(testCase.updatedReadOnlyState);
        });
      });

      it('should set the measure type control to read only if the isMeasureTypeReadOnly input is true and isTakeoffMeasureReadOnly$ is false', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        mockTakeoffMeasureFacade.isTakeoffMeasureReadOnly$ = of(false);

        const fixture = setupFixture().fixture;
        fixture.componentInstance.isMeasureTypeReadOnly = true;
        fixture.detectChanges();

        // Assert
        const measureTypeSelect = fixture.debugElement
          .query(By.css(`[data-test-select='measureType']`))
          .injector.get(NgSelectComponent);
        expect(measureTypeSelect.readonly).toBe(true);
      });

      it('should set the measure type control to writable if the isMeasureTypeReadOnly input is false and isTakeoffMeasureReadOnly$ is false', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        mockTakeoffMeasureFacade.isTakeoffMeasureReadOnly$ = of(false);

        const fixture = setupFixture().fixture;
        fixture.detectChanges();
        fixture.componentInstance.isMeasureTypeReadOnly = false;

        // Assert
        const measureTypeSelect = fixture.debugElement
          .query(By.css(`[data-test-select='measureType']`))
          .injector.get(NgSelectComponent);
        expect(measureTypeSelect.readonly).toBe(false);
      });
    });

    describe('Measure Type Hidden', () => {
      it('should also clear the length value when the count is cleared', () => {
        const measureFacade = TestBed.inject(TakeoffMeasureFacade);
        spyOn(measureFacade, 'lengthCleared');
        const { fixture, component } = setupFixture();
        component.isMeasureTypeVisible = false;

        component.onCountCleared();
        fixture.detectChanges();

        expect(measureFacade.lengthCleared).toHaveBeenCalled();
      });

      it('should also clear count value when length is cleared', () => {
        const measureFacade = TestBed.inject(TakeoffMeasureFacade);
        spyOn(measureFacade, 'countCleared');
        const { fixture, component } = setupFixture();
        component.isMeasureTypeVisible = false;

        component.onLengthCleared();
        fixture.detectChanges();

        expect(measureFacade.countCleared).toHaveBeenCalled();
      });

      it('should pass validation when both the count and length value are valid', () => {
        const { fixture, component } = setupFixture();
        component.isMeasureTypeVisible = false;
        component.measureForm.controls.count.setValue(1);
        component.measureForm.controls.length.setValue(2);
        fixture.detectChanges();

        expect(component.measureForm.valid).toBeTrue();
      });

      it('should fail validation when the count value is not valid', () => {
        const { fixture, component } = setupFixture();
        component.isMeasureTypeVisible = false;
        component.measureForm.controls.count.setValue(-1);
        component.measureForm.controls.length.setValue(2);
        fixture.detectChanges();

        expect(component.measureForm.valid).toBeFalse();
      });

      it('should fail validation when the length value is not valid', () => {
        const { fixture, component } = setupFixture();
        component.isMeasureTypeVisible = false;
        component.measureForm.controls.count.setValue(1);
        component.measureForm.controls.length.setValue(-2);
        fixture.detectChanges();

        expect(component.measureForm.valid).toBeFalse();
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

      it('should fail validation when value does not meet the minimum count value', async () => {
        const { fixture, component } = setupFixture();
        component.minCountValue = 1;
        fixture.detectChanges();

        component.measureForm.controls.length.setValue(0);
        fixture.detectChanges();

        expect(component.measureForm.controls.count.valid).toBeFalse();
      });

      it('should pass validation when value meets the minimum count value', async () => {
        const { fixture, component } = setupFixture();
        component.minCountValue = 1;
        fixture.detectChanges();

        component.measureForm.controls.count.setValue(2);
        fixture.detectChanges();

        expect(component.measureForm.controls.count.valid).toBeTrue();
      });

      it('should NOT cause form validation to fail when control is flagged as disabled and valid length value exists', async () => {
        const { fixture, component } = setupFixture();
        component.ngOnChanges({ isCountDisabled: { currentValue: true } } as any);
        component.measureForm.controls.length.setValue(1);
        fixture.detectChanges();

        expect(component.measureForm.valid).toBeTrue();
      });
    });

    describe('Value Changes', () => {
      it('should update the form value when state changes, without emitting a value change event', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffSubject = new Subject<ActiveTakeoff>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffSubject.asObservable();
        mockTakeoffMeasureFacade.isInEditMode$ = of(true);

        const { fixture, component } = setupFixture();
        fixture.detectChanges();
        const setValueSpy = spyOn(component.measureForm.controls.count, 'setValue').and.callThrough();

        takeoffSubject.next({ count: 1 } as any);

        expect(setValueSpy).toHaveBeenCalledWith(1, { emitEvent: false });
        expect(component.measureForm.controls.count.value).toEqual(1);
      });

      it('should ignore count updates received via the command stream when the current measure type is Length', () => {
        const measureFacade = TestBed.inject(TakeoffMeasureFacade);
        measureFacade.takeoffMeasure$ = of({ measureType: ItemMeasureType.Length } as any);
        measureFacade.isInEditMode$ = of(true);

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const setCountValueSpy = spyOn(component.measureForm.controls.count, 'setValue');
        updateTakeoffCountSubject$.next({ quantity: 1 });

        expect(setCountValueSpy).not.toHaveBeenCalled();
      });

      it('should ignore count updates received via the command stream when the current count field is flagged disabled', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();
        component.ngOnChanges({ isCountDisabled: { currentValue: true } } as any);

        const setCountValueSpy = spyOn(component.measureForm.controls.count, 'setValue');
        updateTakeoffCountSubject$.next({ quantity: 1 });

        expect(setCountValueSpy).not.toHaveBeenCalled();
      });

      it('should update the form value when a count update is received via the command stream', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const setCountValueSpy = spyOn(component.measureForm.controls.count, 'setValue');
        updateTakeoffCountSubject$.next({ quantity: 1 });

        expect(setCountValueSpy).toHaveBeenCalledWith(1);
      });

      it('should clear the form value when a count update is received via the command stream that is below minimum count value', () => {
        const { fixture, component } = setupFixture();
        component.minCountValue = 1;
        fixture.detectChanges();
        fixture.detectChanges();

        const setCountValueSpy = spyOn(component.measureForm.controls.count, 'setValue');
        updateTakeoffCountSubject$.next({ quantity: 0 });

        expect(setCountValueSpy).toHaveBeenCalledWith(undefined);
      });

      it('should update the count value in state and emit when the form value is changed', () => {
        const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const countUpdateSpy = spyOn(takeoffMeasureFacade, 'countUpdated');

        const { fixture, component } = setupFixture();
        const countEmitSpy = spyOn(component.countChanged, 'emit');
        fixture.detectChanges();

        component.measureForm.controls.count.setValue(3);
        fixture.detectChanges();

        expect(countUpdateSpy).toHaveBeenCalledWith(3);
        expect(countEmitSpy).toHaveBeenCalledWith(3);
      });

      it('should clear the count value in state and emit when the control is cleared', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const spyTakeoffCountCleared = spyOn(mockTakeoffMeasureFacade, 'countCleared');

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        component.onCountCleared();

        expect(spyTakeoffCountCleared).toHaveBeenCalled();
      });

      it('should set count setValue to undefined when isCountDisabled is true', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const countDisableSpy = spyOn(component.measureForm.controls.count, 'disable');
        const setCountValueSpy = spyOn(component.measureForm.controls.count, 'setValue');

        component.ngOnChanges({ isCountDisabled: { currentValue: true } } as any);

        expect(countDisableSpy).toHaveBeenCalledWith({ emitEvent: false });
        expect(setCountValueSpy).toHaveBeenCalledWith(undefined);
      });

      it('should not set count setValue to undefined when isCountDisabled is false', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const countEnableSpy = spyOn(component.measureForm.controls.count, 'enable');
        const setCountValueSpy = spyOn(component.measureForm.controls.count, 'setValue');

        component.ngOnChanges({ isCountDisabled: { currentValue: false } } as any);

        expect(countEnableSpy).toHaveBeenCalledWith({ emitEvent: false });
        expect(setCountValueSpy).not.toHaveBeenCalled();
      });
    });

    describe('Visibility', () => {
      it('should show the Count control when isMeasureTypeVisible is false, regardless of measure type value', () => {
        const { fixture, component } = setupFixture();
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
          const isTakeoffMeasureReadOnly = new Subject<boolean>();
          const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
          mockTakeoffMeasureFacade.isTakeoffMeasureReadOnly$ = isTakeoffMeasureReadOnly.asObservable();

          const fixture = setupFixture().fixture;
          fixture.detectChanges();

          isTakeoffMeasureReadOnly.next(testCase.initialReadOnlyState);
          fixture.detectChanges();

          // Act
          isTakeoffMeasureReadOnly.next(testCase.updatedReadOnlyState);
          fixture.detectChanges();

          // Assert
          const countInput = fixture.debugElement
            .query(By.css(`[data-test-input='count']`))
            .injector.get(DxNumberBoxComponent);
          expect(countInput.readOnly).toBe(testCase.updatedReadOnlyState);
        });
      });
    });
    describe('Is not Editable', () => {
      [
        {isTakeoffMeasureReadOnly: true,  inEditMode: true, inLinkingMode: true, expected: true},
        {isTakeoffMeasureReadOnly: true,  inEditMode: false, inLinkingMode: true, expected: true},
        {isTakeoffMeasureReadOnly: true,  inEditMode: false, inLinkingMode: false, expected: false},
        {isTakeoffMeasureReadOnly: false,  inEditMode: true, inLinkingMode: true, expected: false},
      ].forEach((test) => {
        it(`should make the count control ${test.expected ? "not" : ""} editable when the takeoff is ${!test.isTakeoffMeasureReadOnly ? "not" : "" } readonly 
          and in edit mode is ${test.inEditMode} and inLinkingMode is ${test.inLinkingMode} `, () => {
          const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);          
          mockTakeoffMeasureFacade.isInEditMode$ = of(test.inEditMode);
          mockTakeoffMeasureFacade.isInLinkingMode$ = of(test.inLinkingMode);
          mockTakeoffMeasureFacade.isTakeoffMeasureReadOnly$ = of(test.isTakeoffMeasureReadOnly);

          const fixture = setupFixture().fixture;
          fixture.detectChanges();

          // Assert
          const countInput = fixture.debugElement
            .query(By.css(`[data-test-input='count']`))
            .injector.get(DxNumberBoxComponent);
          expect(countInput.disabled).toBe(test.expected);
        });
      });
    });

    describe('Placeholder Text', () => {
      it('should hide the placeholder text when disabled', () => {
        const { fixture, component } = setupFixture();
        spyOnProperty(component.measureForm.controls.count, 'disabled').and.returnValue(true);
        fixture.detectChanges();

        // Assert
        const countInput = fixture.debugElement
          .query(By.css(`[data-test-input='count']`))
          .injector.get(DxNumberBoxComponent);

        expect(countInput.placeholder).toBeFalsy();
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

      it('should fail validation when value does not meet the minimum length value', async () => {
        const { fixture, component } = setupFixture();
        component.minLengthValue = 0.1;
        fixture.detectChanges();

        component.measureForm.controls.length.setValue(0.05);
        fixture.detectChanges();

        expect(component.measureForm.controls.length.valid).toBeFalse();
      });

      it('should pass validation when value meets the minimum length value', async () => {
        const { fixture, component } = setupFixture();
        component.minLengthValue = 0.1;
        fixture.detectChanges();

        component.measureForm.controls.length.setValue(0.1);
        fixture.detectChanges();

        expect(component.measureForm.controls.length.valid).toBeTrue();
      });

      it('should NOT fail form validation when control has been flagged as disabled and a valid count value exists', () => {
        const { fixture, component } = setupFixture();
        component.ngOnChanges({ isLengthDisabled: { currentValue: true } } as any);
        component.measureForm.controls.count.setValue(1);
        fixture.detectChanges();

        expect(component.measureForm.valid).toBeTrue();
      });
    });

    describe('Value Changes', () => {
      it('should update the form value when state changes, without emitting a value change event', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffSubject = new Subject<ActiveTakeoff>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffSubject.asObservable();
        mockTakeoffMeasureFacade.isInEditMode$ = of(true);

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const setValueSpy = spyOn(component.measureForm.controls.length, 'setValue').and.callThrough();

        takeoffSubject.next({ length: 2 } as any);

        expect(setValueSpy).toHaveBeenCalledWith(2, { emitEvent: false });
        expect(component.measureForm.controls.length.value).toEqual(2);
      });

      it('should ignore length updates received via the command stream when the current measure type is Count', () => {
        const measureFacade = TestBed.inject(TakeoffMeasureFacade);
        measureFacade.takeoffMeasure$ = of({ measureType: ItemMeasureType.Count } as any);
        measureFacade.isInEditMode$ = of(true);

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const setLengthValueSpy = spyOn(component.measureForm.controls.length, 'setValue');
        updateTakeoffLengthSubject$.next({ quantity: 1 });

        expect(setLengthValueSpy).not.toHaveBeenCalled();
      });

      it('should ignore length updates received via the command stream when the length field is disabled', async () => {
        const measureFacade = TestBed.inject(TakeoffMeasureFacade);
        measureFacade.takeoffMeasure$ = of({ measureType: ItemMeasureType.Length } as any);
        measureFacade.isInEditMode$ = of(true);

        const { fixture, component } = setupFixture();
        fixture.detectChanges();
        component.ngOnChanges({ isLengthDisabled: { currentValue: true } } as any);

        const setLengthValueSpy = spyOn(component.measureForm.controls.length, 'setValue');

        updateTakeoffLengthSubject$.next({ quantity: 1 });

        expect(setLengthValueSpy).not.toHaveBeenCalled();
      });

      it('should update the form value when a length update is received via the command stream', () => {
        const { fixture, component } = setupFixture();
        component.measureForm.controls.measureType.setValue(ItemMeasureType.Length, { emitEvent: true });
        fixture.detectChanges();

        const setLengthValueSpy = spyOn(component.measureForm.controls.length, 'setValue');
        updateTakeoffLengthSubject$.next({ quantity: 1 });

        expect(setLengthValueSpy).toHaveBeenCalledWith(1);
      });

      it('should clear the form value when a length update is received via the command stream that is below minimum length value', () => {
        const { fixture, component } = setupFixture();
        component.minLengthValue = 1;
        component.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
        fixture.detectChanges();

        const setLengthValueSpy = spyOn(component.measureForm.controls.length, 'setValue');
        updateTakeoffLengthSubject$.next({ quantity: 0 });

        expect(setLengthValueSpy).toHaveBeenCalledWith(undefined);
      });

      it('should update the length value in state when the form value is changed', () => {
        const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const lengthUpdateSpy = spyOn(takeoffMeasureFacade, 'lengthUpdated');

        const { fixture, component } = setupFixture();
        const lengthEmitSpy = spyOn(component.lengthChanged, 'emit');
        fixture.detectChanges();

        component.measureForm.controls.length.setValue(5);
        fixture.detectChanges();

        expect(lengthUpdateSpy).toHaveBeenCalledWith(5);
        expect(lengthEmitSpy).toHaveBeenCalledWith(5);
      });

      it('should clear the length value in state when the control is cleared', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const spyTakeoffLengthCleared = spyOn(mockTakeoffMeasureFacade, 'lengthCleared');

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        component.onLengthCleared();

        expect(spyTakeoffLengthCleared).toHaveBeenCalled();
      });

      it('should set length setValue to undefined when isLengthDisabled is true', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const lengthDisableSpy = spyOn(component.measureForm.controls.length, 'disable');
        const setLengthValueSpy = spyOn(component.measureForm.controls.length, 'setValue');

        component.ngOnChanges({ isLengthDisabled: { currentValue: true } } as any);

        expect(lengthDisableSpy).toHaveBeenCalledWith({ emitEvent: false });
        expect(setLengthValueSpy).toHaveBeenCalledWith(undefined);
      });

      it('should not set length setValue to undefined when isLengthDisabled is false', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const lengthEnableSpy = spyOn(component.measureForm.controls.length, 'enable');
        const setLengthValueSpy = spyOn(component.measureForm.controls.length, 'setValue');

        component.ngOnChanges({ isLengthDisabled: { currentValue: false } } as any);

        expect(lengthEnableSpy).toHaveBeenCalledWith({ emitEvent: false });
        expect(setLengthValueSpy).not.toHaveBeenCalled();
      });
    });

    describe('Visibility', () => {
      it('should show the Length control when isMeasureTypeVisible is false, regardless of measure type value', () => {
        const { fixture, component } = setupFixture();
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
        it('should be read only when the measure is marked as as readonly i.e. locked for user input from state', () => {
          const isTakeoffMeasureReadOnly = new Subject<boolean>();
          const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
          mockTakeoffMeasureFacade.isTakeoffMeasureReadOnly$ = isTakeoffMeasureReadOnly.asObservable();

          const fixture = setupFixture().fixture;
          fixture.componentInstance.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
          fixture.detectChanges();

          isTakeoffMeasureReadOnly.next(testCase.initialReadOnlyState);
          fixture.detectChanges();

          // Act
          isTakeoffMeasureReadOnly.next(testCase.updatedReadOnlyState);
          fixture.detectChanges();

          // Assert
          const countInput = fixture.debugElement
            .query(By.css(`[data-test-input='length']`))
            .injector.get(DxNumberBoxComponent);
          expect(countInput.readOnly).toBe(testCase.updatedReadOnlyState);
        });
      });
    });

    describe('Placeholder Text', () => {
      it('should hide the placeholder text when disabled', () => {
        const { fixture, component } = setupFixture();
        fixture.componentInstance.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
        spyOnProperty(component.measureForm.controls.length, 'disabled').and.returnValue(true);
        fixture.detectChanges();

        // Assert
        const countInput = fixture.debugElement
          .query(By.css(`[data-test-input='length']`))
          .injector.get(DxNumberBoxComponent);

        expect(countInput.placeholder).toBeFalsy();
      });
    });
  });

  it('ngAfterViewInit shoud be focus Count input when isFocused is true', fakeAsync(()=>{
    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.isFocused =true;
    component.takeoffForm = new FormGroup({});
    component.countInput = <any>{ instance: { focus() {} } };
    const countFocusSpy = spyOn(component.countInput.instance, 'focus');
    component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);

    component.ngAfterViewInit();
    tick(1000);
    expect(countFocusSpy).toHaveBeenCalled();
  }));
});
