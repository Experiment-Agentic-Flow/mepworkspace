import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMeasureFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff, TakeoffMeasure } from '@hcworkspace/hcui/takeoff/core/model';
import { ClearButtonDirective } from '@hcworkspace/shared/legacy/ui';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxNumberBoxComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Subject, of } from 'rxjs';
import { TakeoffMeasureComponent } from './takeoff-measure.component';
import { NgSelectModule } from '@ng-select/ng-select';

describe('TakeoffMeasureComponent', () => {
  let component: TakeoffMeasureComponent;
  let fixture: ComponentFixture<TakeoffMeasureComponent>;

  const updateTakeoffCountSubject$ = new Subject<{ quantity: number }>();
  const updateTakeoffLengthSubject$ = new Subject<{ quantity: number }>();

  beforeEach(async () => {
    const mockTakeoffMeasureFacade = MockService(TakeoffMeasureFacade, {
      takeoffMeasure$: EMPTY,
      countUpdated: (x) => {},
      lengthUpdated: (x) => {},
      parallelRunsUpdated: (x) => {},
      isMeasureLinked$: of(false),
      measureTypeSelected: (x) => {},
      updateTakeoffCount$: updateTakeoffCountSubject$.asObservable(),
      updateTakeoffLength$: updateTakeoffLengthSubject$.asObservable(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        ReactiveFormsModule,
        NgSelectModule,
      ],
      declarations: [TakeoffMeasureComponent, MockComponent(DxNumberBoxComponent), MockDirective(ClearButtonDirective)],
      providers: [{ provide: TakeoffMeasureFacade, useFactory: () => mockTakeoffMeasureFacade },
        provideZoneChangeDetection()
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
  });

  beforeEach(() => {});

  const setupFixture = () => {
    fixture = TestBed.createComponent(TakeoffMeasureComponent);
    component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    return { fixture, component };
  };

  it('should create', () => {
    fixture = TestBed.createComponent(TakeoffMeasureComponent);
    component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should add the measure form to the provided takeoffForm and emit events', () => {
    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup({});
    const spyAddControl = jest.spyOn(component.takeoffForm, 'addControl');
    fixture.detectChanges();

    expect(spyAddControl).toHaveBeenCalledWith('takeoffMeasure', component.measureForm);
  });

  describe('Measure Type Control', () => {
    describe('Value Changes', () => {
      it('should update the form value when state value changes', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffSubject = new Subject<ActiveTakeoff>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffSubject.asObservable();

        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.takeoffForm = new FormGroup({});
        fixture.detectChanges();
        const setValueSpy = jest.spyOn(component.measureForm.controls.measureType, 'setValue');
        takeoffSubject.next(<any>{ measureType: ItemMeasureType.Length });

        expect(setValueSpy).toHaveBeenCalledWith(ItemMeasureType.Length);
        expect(component.measureForm.controls.measureType.value).toEqual(ItemMeasureType.Length);
      });

      it('should update the measure type value in state when the form value is changed', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        jest.spyOn(mockTakeoffMeasureFacade, 'measureTypeSelected');
        const fixture = TestBed.createComponent(TakeoffMeasureComponent);
        const component = fixture.componentInstance;
        component.takeoffForm = new FormGroup({});
        fixture.detectChanges();

        component.measureForm.controls.measureType.setValue(ItemMeasureType.Length);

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
        it('should update the measure type control read only state as the measure isLinked flag is updated ', () => {
          const isMeasureLinkedSubject = new Subject<boolean>();
          const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
          mockTakeoffMeasureFacade.isMeasureLinked$ = isMeasureLinkedSubject.asObservable();

          const fixture = setupFixture().fixture;
          fixture.detectChanges();

          isMeasureLinkedSubject.next(testCase.initialReadOnlyState);
          fixture.detectChanges();

          // Act
          isMeasureLinkedSubject.next(testCase.updatedReadOnlyState);
          fixture.detectChanges();

          // Assert
          const measureTypeSelect = fixture.debugElement
            .query(By.css(`[data-test-select='measureType']`))
            .injector.get(NgSelectComponent);
          expect(measureTypeSelect.readonly()).toBe(testCase.updatedReadOnlyState);
        });
      });

      it('should set the measure type control to read only if the isMeasureTypeReadOnly input is true and isTakeoffMeasureReadOnly$ is false', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        mockTakeoffMeasureFacade.isMeasureLinked$ = of(false);

        const fixture = setupFixture().fixture;
        fixture.componentInstance.isMeasureTypeReadOnly = true;
        fixture.detectChanges();

        // Assert
        const measureTypeSelect = fixture.debugElement
          .query(By.css(`[data-test-select='measureType']`))
          .injector.get(NgSelectComponent);
        expect(measureTypeSelect.readonly()).toBe(true);
      });

      it('should set the measure type control to writable if the isMeasureTypeReadOnly input is false and isTakeoffMeasureReadOnly$ is false', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        mockTakeoffMeasureFacade.isMeasureLinked$ = of(false);

        const fixture = setupFixture().fixture;
        fixture.detectChanges();
        fixture.componentInstance.isMeasureTypeReadOnly = false;

        // Assert
        const measureTypeSelect = fixture.debugElement
          .query(By.css(`[data-test-select='measureType']`))
          .injector.get(NgSelectComponent);
        expect(measureTypeSelect.readonly()).toBe(false);
      });
    });

    describe('Measure Type Hidden', () => {
      it('should also clear the length value when the count is cleared', () => {
        const measureFacade = TestBed.inject(TakeoffMeasureFacade);
        jest.spyOn(measureFacade, 'lengthCleared');
        const { fixture, component } = setupFixture();
        component.isMeasureTypeVisible = false;

        component.onCountCleared();
        fixture.detectChanges();

        expect(measureFacade.lengthCleared).toHaveBeenCalled();
      });

      it('should also clear count value when length is cleared', () => {
        const measureFacade = TestBed.inject(TakeoffMeasureFacade);
        jest.spyOn(measureFacade, 'countCleared');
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

        expect(component.measureForm.valid).toEqual(true);
      });

      it('should fail validation when the count value is not valid', () => {
        const { fixture, component } = setupFixture();
        component.isMeasureTypeVisible = false;
        component.measureForm.controls.count.setValue(-1);
        component.measureForm.controls.length.setValue(2);
        fixture.detectChanges();

        expect(component.measureForm.valid).toEqual(false);
      });

      it('should fail validation when the length value is not valid', () => {
        const { fixture, component } = setupFixture();
        component.isMeasureTypeVisible = false;
        component.measureForm.controls.count.setValue(1);
        component.measureForm.controls.length.setValue(-2);
        fixture.detectChanges();

        expect(component.measureForm.valid).toEqual(false);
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
        const countFocusSpy = jest.spyOn(component.countInput.instance, 'focus');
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

        expect(component.measureForm.controls.count.valid).toEqual(false);
      });

      it('should fail validation when value does not meet the minimum count value', async () => {
        const { fixture, component } = setupFixture();
        component.minCountValue = 1;
        fixture.detectChanges();

        component.measureForm.controls.length.setValue(0);
        fixture.detectChanges();

        expect(component.measureForm.controls.count.valid).toEqual(false);
      });

      it('should pass validation when value meets the minimum count value', async () => {
        const { fixture, component } = setupFixture();
        component.minCountValue = 1;
        fixture.detectChanges();

        component.measureForm.controls.count.setValue(2);
        fixture.detectChanges();

        expect(component.measureForm.controls.count.valid).toEqual(true);
      });

      it('should NOT cause form validation to fail when control is flagged as disabled and valid length value exists', async () => {
        const { fixture, component } = setupFixture();
        component.ngOnChanges({ isCountDisabled: { currentValue: true } } as any);
        component.measureForm.controls.length.setValue(1);
        fixture.detectChanges();

        expect(component.measureForm.valid).toEqual(true);
      });

      it('should re-validate when disabled', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const countDisableSpy = jest.spyOn(component.measureForm.controls.count, 'disable');

        component.ngOnChanges({ isCountDisabled: { currentValue: true } } as any);

        expect(countDisableSpy).not.toHaveBeenCalledWith({ emitEvent: false });
      });

      it('should re-validate when enabled', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const countEnableSpy = jest.spyOn(component.measureForm.controls.count, 'enable');

        component.ngOnChanges({ isCountDisabled: { currentValue: false } } as any);

        expect(countEnableSpy).not.toHaveBeenCalledWith({ emitEvent: false });
      });
    });

    describe('Value Changes', () => {
      it('should update the form value when state value changes', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffSubject = new Subject<ActiveTakeoff>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffSubject.asObservable();

        const { fixture, component } = setupFixture();
        fixture.detectChanges();
        const setValueSpy = jest.spyOn(component.measureForm.controls.count, 'setValue');

        takeoffSubject.next({ count: 1 } as any);

        expect(setValueSpy).toHaveBeenCalledWith(1);
        expect(component.measureForm.controls.count.value).toEqual(1);
      });

      it('should update the count value in state when the form value is changed', () => {
        const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const countUpdateSpy = jest.spyOn(takeoffMeasureFacade, 'countUpdated');

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        component.measureForm.controls.count.setValue(3);
        fixture.detectChanges();

        expect(countUpdateSpy).toHaveBeenCalledWith(3);
      });

      it('should NOT update the count value in state when the form value is changed due to a state change', () => {
        const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffMeasureSubject = new Subject<TakeoffMeasure>();
        takeoffMeasureFacade.takeoffMeasure$ = takeoffMeasureSubject.asObservable();
        const countUpdateSpy = jest.spyOn(takeoffMeasureFacade, 'countUpdated');

        const { fixture } = setupFixture();
        fixture.detectChanges();

        takeoffMeasureSubject.next({ count: 3 } as any);
        fixture.detectChanges();

        expect(countUpdateSpy).not.toHaveBeenCalled();
      });

      it('should clear the count value in state and emit when the control is cleared', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const spyTakeoffCountCleared = jest.spyOn(mockTakeoffMeasureFacade, 'countCleared');

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        component.onCountCleared();

        expect(spyTakeoffCountCleared).toHaveBeenCalled();
      });

      it('should emit a changed event when the form value changes due to a user edit', () => {
        const { fixture, component } = setupFixture();
        const countEmitSpy = jest.spyOn(component.countChanged, 'emit');
        fixture.detectChanges();

        component.measureForm.controls.count.setValue(3);
        fixture.detectChanges();

        expect(countEmitSpy).toHaveBeenCalledWith(3);
      });

      it('should emit a changed event when the form value changes due to state change', () => {
        const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffMeasureSubject = new Subject<TakeoffMeasure>();
        takeoffMeasureFacade.takeoffMeasure$ = takeoffMeasureSubject.asObservable();

        const { fixture, component } = setupFixture();
        const countChangedEmitSpy = jest.spyOn(component.countChanged, 'emit');
        fixture.detectChanges();

        takeoffMeasureSubject.next({ count: 3 } as any);
        fixture.detectChanges();

        expect(countChangedEmitSpy).toHaveBeenCalledWith(3);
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
      it('should make the count control read only when the measure is linked', () => {
        const isMeasureLinkedSubject = new BehaviorSubject<boolean>(false);
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        mockTakeoffMeasureFacade.isMeasureLinked$ = isMeasureLinkedSubject.asObservable();

        const fixture = setupFixture().fixture;
        fixture.detectChanges();

        // Act
        isMeasureLinkedSubject.next(true);
        fixture.detectChanges();

        // Assert
        const countInput = fixture.debugElement
          .query(By.css(`[data-test-input='count']`))
          .injector.get(DxNumberBoxComponent);

        expect(countInput.readOnly).toBe(true);
      });
    });

    describe('Disabled', () => {
      it('should disable the field when isCountDisabled is true', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const countDisableSpy = jest.spyOn(component.measureForm.controls.count, 'disable');

        component.ngOnChanges({ isCountDisabled: { currentValue: true } } as any);

        expect(countDisableSpy).toHaveBeenCalled();
      });

      it('should enable the field when isCountDisabled is false', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const countEnableSpy = jest.spyOn(component.measureForm.controls.count, 'enable');
        const setCountValueSpy = jest.spyOn(component.measureForm.controls.count, 'setValue');

        component.ngOnChanges({ isCountDisabled: { currentValue: false } } as any);

        expect(countEnableSpy).toHaveBeenCalled();
      });

      it('should disable the field when measureType changes to length', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffMeasureSubject = new Subject<TakeoffMeasure>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffMeasureSubject.asObservable();

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const disableSpy = jest.spyOn(component.measureForm.controls.count, 'disable');

        takeoffMeasureSubject.next({ measureType: ItemMeasureType.Length } as any);

        expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
      });

      it('should enable the field when measureType changes to count', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffMeasureSubject = new Subject<TakeoffMeasure>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffMeasureSubject.asObservable();

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const enableSpy = jest.spyOn(component.measureForm.controls.count, 'enable');

        takeoffMeasureSubject.next({ measureType: ItemMeasureType.Count } as any);

        expect(enableSpy).toHaveBeenCalledWith({ emitEvent: false });
      });
    });

    describe('Placeholder Text', () => {
      it('should hide the placeholder text when disabled', () => {
        const { fixture, component } = setupFixture();
        jest.spyOn(component.measureForm.controls.count, 'disabled', 'get').mockReturnValue(true);
        fixture.detectChanges();

        // Assert
        const countInput = fixture.debugElement
          .query(By.css(`[data-test-input='count']`))
          .injector.get(DxNumberBoxComponent);

        expect(countInput.placeholder).toBeFalsy();
      });
    });

    describe('Formatting', () => {
      it('should display 0 values as empty when the control is disabled', () => {
        const { fixture, component } = setupFixture();
        jest.spyOn(component.measureForm.controls.count, 'disabled', 'get').mockReturnValue(true);
        fixture.detectChanges();

        // Assert
        const countInput = fixture.debugElement
          .query(By.css(`[data-test-input='count']`))
          .injector.get(DxNumberBoxComponent);

        const formattedValue = (countInput.format as any).formatter(0);
        expect(formattedValue).toEqual('');
      });

      it('should display > 0 values when the control is disabled', () => {
        const { fixture, component } = setupFixture();
        jest.spyOn(component.measureForm.controls.count, 'disabled', 'get').mockReturnValue(true);
        fixture.detectChanges();

        // Assert
        const countInput = fixture.debugElement
          .query(By.css(`[data-test-input='count']`))
          .injector.get(DxNumberBoxComponent);

        const formattedValue = (countInput.format as any).formatter(100);
        expect(formattedValue).toEqual('100');
      });

      it('should display values to two decimal places when the control is enabled', () => {
        const { fixture, component } = setupFixture();
        jest.spyOn(component.measureForm.controls.count, 'disabled', 'get').mockReturnValue(false);
        fixture.detectChanges();

        // Assert
        const countInput = fixture.debugElement
          .query(By.css(`[data-test-input='count']`))
          .injector.get(DxNumberBoxComponent);

        expect(countInput.format).toEqual('#,##0.##');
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
        const lengthFocusSpy = jest.spyOn(component.lengthInput.instance, 'focus');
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

        expect(component.measureForm.controls.length.valid).toEqual(false);
      });

      it('should fail validation when value does not meet the minimum length value', async () => {
        const { fixture, component } = setupFixture();
        component.minLengthValue = 0.1;
        fixture.detectChanges();

        component.measureForm.controls.length.setValue(0.05);
        fixture.detectChanges();

        expect(component.measureForm.controls.length.valid).toEqual(false);
      });

      it('should pass validation when value meets the minimum length value', async () => {
        const { fixture, component } = setupFixture();
        component.minLengthValue = 0.1;
        fixture.detectChanges();

        component.measureForm.controls.length.setValue(0.1);
        fixture.detectChanges();

        expect(component.measureForm.controls.length.valid).toEqual(true);
      });

      it('should NOT fail form validation when control has been flagged as disabled and a valid count value exists', () => {
        const { fixture, component } = setupFixture();
        component.ngOnChanges({ isLengthDisabled: { currentValue: true } } as any);
        component.measureForm.controls.count.setValue(1);
        fixture.detectChanges();

        expect(component.measureForm.valid).toEqual(true);
      });

      it('should re-validate when disabled', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const lengthDisableSpy = jest.spyOn(component.measureForm.controls.length, 'disable');

        component.ngOnChanges({ isLengthDisabled: { currentValue: true } } as any);

        expect(lengthDisableSpy).not.toHaveBeenCalledWith({ emitEvent: false });
      });

      it('should re-validate when enabled', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const lengthEnableSpy = jest.spyOn(component.measureForm.controls.length, 'enable');

        component.ngOnChanges({ isLengthDisabled: { currentValue: false } } as any);

        expect(lengthEnableSpy).not.toHaveBeenCalledWith({ emitEvent: false });
      });
    });

    describe('Value Changes', () => {
      it('should update the form value when state value changes', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffSubject = new Subject<ActiveTakeoff>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffSubject.asObservable();

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const setValueSpy = jest.spyOn(component.measureForm.controls.length, 'setValue');

        takeoffSubject.next({ length: 2 } as any);

        expect(setValueSpy).toHaveBeenCalledWith(2);
        expect(component.measureForm.controls.length.value).toEqual(2);
      });

      it('should update the length value in state when the form value is changed', () => {
        const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const lengthUpdateSpy = jest.spyOn(takeoffMeasureFacade, 'lengthUpdated');

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        component.measureForm.controls.length.setValue(5);
        fixture.detectChanges();

        expect(lengthUpdateSpy).toHaveBeenCalledWith(5);
      });

      it('should NOT update the length value in state when the form value is changed due to a state change', () => {
        const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffMeasureSubject = new Subject<TakeoffMeasure>();
        takeoffMeasureFacade.takeoffMeasure$ = takeoffMeasureSubject.asObservable();
        const lengthUpdateSpy = jest.spyOn(takeoffMeasureFacade, 'lengthUpdated');

        const { fixture } = setupFixture();
        fixture.detectChanges();

        takeoffMeasureSubject.next({ length: 5 } as any);
        fixture.detectChanges();

        expect(lengthUpdateSpy).not.toHaveBeenCalled();
      });

      it('should clear the length value in state when the control is cleared', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const spyTakeoffLengthCleared = jest.spyOn(mockTakeoffMeasureFacade, 'lengthCleared');

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        component.onLengthCleared();

        expect(spyTakeoffLengthCleared).toHaveBeenCalled();
      });

      it('should emit a changed event when the form value changes due to a user edit', () => {
        const { fixture, component } = setupFixture();
        const lengthChangedEmitSpy = jest.spyOn(component.lengthChanged, 'emit');
        fixture.detectChanges();

        component.measureForm.controls.length.setValue(5);
        fixture.detectChanges();

        expect(lengthChangedEmitSpy).toHaveBeenCalledWith(5);
      });

      it('should emit a changed event when the form value changes due to state change', () => {
        const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffMeasureSubject = new Subject<TakeoffMeasure>();
        takeoffMeasureFacade.takeoffMeasure$ = takeoffMeasureSubject.asObservable();

        const { fixture, component } = setupFixture();
        const lengthChangedEmitSpy = jest.spyOn(component.lengthChanged, 'emit');
        fixture.detectChanges();

        takeoffMeasureSubject.next({ length: 5 } as any);
        fixture.detectChanges();

        expect(lengthChangedEmitSpy).toHaveBeenCalledWith(5);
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
      it('should make the length control read only when the measure is linked', () => {
        const isMeasureLinkedSubject = new BehaviorSubject<boolean>(false);
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        mockTakeoffMeasureFacade.isMeasureLinked$ = isMeasureLinkedSubject.asObservable();

        const { fixture } = setupFixture();
        fixture.componentInstance.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
        fixture.detectChanges();

        // Act
        isMeasureLinkedSubject.next(true);
        fixture.detectChanges();

        // Assert
        const lengthInput = fixture.debugElement
          .query(By.css(`[data-test-input='length']`))
          .injector.get(DxNumberBoxComponent);

        expect(lengthInput.readOnly).toBe(true);
      });
    });

    describe('Disabled', () => {
      it('should disable the field when isLengthDisabled is true', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const lengthDisableSpy = jest.spyOn(component.measureForm.controls.length, 'disable');

        component.ngOnChanges({ isLengthDisabled: { currentValue: true } } as any);

        expect(lengthDisableSpy).toHaveBeenCalled();
      });

      it('should disable the field when measureType changes to count', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffMeasureSubject = new Subject<TakeoffMeasure>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffMeasureSubject.asObservable();

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const lengthDisableSpy = jest.spyOn(component.measureForm.controls.length, 'disable');

        takeoffMeasureSubject.next({ measureType: ItemMeasureType.Count } as any);

        expect(lengthDisableSpy).toHaveBeenCalledWith({ emitEvent: false });
      });

      it('should enable the field when measureType changes to length', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffMeasureSubject = new Subject<TakeoffMeasure>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffMeasureSubject.asObservable();

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const lengthEnableSpy = jest.spyOn(component.measureForm.controls.length, 'enable');

        takeoffMeasureSubject.next({ measureType: ItemMeasureType.Length } as any);

        expect(lengthEnableSpy).toHaveBeenCalledWith({ emitEvent: false });
      });

      it('should enable the field when isLengthDisabled is false', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();
        const lengthEnableSpy = jest.spyOn(component.measureForm.controls.length, 'enable');

        component.ngOnChanges({ isLengthDisabled: { currentValue: false } } as any);

        expect(lengthEnableSpy).toHaveBeenCalled();
      });
    });

    describe('Placeholder Text', () => {
      it('should hide the placeholder text when disabled', () => {
        const { fixture, component } = setupFixture();
        fixture.componentInstance.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
        jest.spyOn(component.measureForm.controls.length, 'disabled', 'get').mockReturnValue(true);
        fixture.detectChanges();

        // Assert
        const lengthInput = fixture.debugElement
          .query(By.css(`[data-test-input='length']`))
          .injector.get(DxNumberBoxComponent);

        expect(lengthInput.placeholder).toBeFalsy();
      });
    });

    describe('Formatting', () => {
      it('should display 0 values as empty when the control is disabled', () => {
        const { fixture, component } = setupFixture();
        fixture.componentInstance.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
        jest.spyOn(component.measureForm.controls.length, 'disabled', 'get').mockReturnValue(true);
        fixture.detectChanges();

        // Assert
        const lengthInput = fixture.debugElement
          .query(By.css(`[data-test-input='length']`))
          .injector.get(DxNumberBoxComponent);

        const formattedValue = (lengthInput.format as any).formatter(0);
        expect(formattedValue).toEqual('');
      });

      it('should still display > 0 values when the control is disabled', () => {
        const { fixture, component } = setupFixture();
        fixture.componentInstance.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
        jest.spyOn(component.measureForm.controls.length, 'disabled', 'get').mockReturnValue(true);
        fixture.detectChanges();

        // Assert
        const lengthInput = fixture.debugElement
          .query(By.css(`[data-test-input='length']`))
          .injector.get(DxNumberBoxComponent);

        const formattedValue = (lengthInput.format as any).formatter(100);
        expect(formattedValue).toEqual('100');
      });

      it('should display values to two decimal places when the control is enabled', () => {
        const { fixture, component } = setupFixture();
        fixture.componentInstance.measureForm.controls.measureType.setValue(ItemMeasureType.Length);
        jest.spyOn(component.measureForm.controls.length, 'disabled', 'get').mockReturnValue(false);
        fixture.detectChanges();

        // Assert
        const lengthInput = fixture.debugElement
          .query(By.css(`[data-test-input='length']`))
          .injector.get(DxNumberBoxComponent);

        expect(lengthInput.format).toEqual('#,##0.##');
      });
    });
  });

  describe('Parallel Runs Control', () => {
    describe('Validation', () => {
      it('should fail validation when value is null', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        component.measureForm.controls.parallelRuns.setValue(null);
        fixture.detectChanges();

        expect(component.measureForm.controls.parallelRuns.valid).toEqual(false);
      });

      it('should fail validation when value is less than 1', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        component.measureForm.controls.parallelRuns.setValue(0);
        fixture.detectChanges();

        expect(component.measureForm.controls.parallelRuns.valid).toEqual(false);
      });

      it('should fail validation when value is greater than 100', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        component.measureForm.controls.parallelRuns.setValue(101);
        fixture.detectChanges();

        expect(component.measureForm.controls.parallelRuns.valid).toEqual(false);
      });

      it('should fail validation when value is not an integer', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        component.measureForm.controls.parallelRuns.setValue(1.5);
        fixture.detectChanges();

        expect(component.measureForm.controls.parallelRuns.valid).toEqual(false);
      });

      it('should pass validation when value is an integer between 1 and 100', () => {
        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        component.measureForm.controls.parallelRuns.setValue(4);
        fixture.detectChanges();

        expect(component.measureForm.controls.parallelRuns.valid).toEqual(true);
      });
    });

    describe('Value Changes', () => {
      it('should update the form value when state value changes', () => {
        const mockTakeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffSubject = new Subject<ActiveTakeoff>();
        mockTakeoffMeasureFacade.takeoffMeasure$ = takeoffSubject.asObservable();

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        const setValueSpy = jest.spyOn(component.measureForm.controls.parallelRuns, 'setValue');

        takeoffSubject.next({ parallelRuns: 3 } as any);

        expect(setValueSpy).toHaveBeenCalledWith(3, { emitEvent: false });
        expect(component.measureForm.controls.parallelRuns.value).toEqual(3);
      });

      it('should update the parallel runs value in state when the form value is changed', () => {
        const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const parallelRunsUpdateSpy = jest.spyOn(takeoffMeasureFacade, 'parallelRunsUpdated');

        const { fixture, component } = setupFixture();
        fixture.detectChanges();

        component.measureForm.controls.parallelRuns.setValue(5);
        fixture.detectChanges();

        expect(parallelRunsUpdateSpy).toHaveBeenCalledWith(5);
      });

      it('should NOT update the parallel runs value in state when the form value is changed due to a state change', () => {
        const takeoffMeasureFacade = TestBed.inject(TakeoffMeasureFacade);
        const takeoffMeasureSubject = new Subject<TakeoffMeasure>();
        takeoffMeasureFacade.takeoffMeasure$ = takeoffMeasureSubject.asObservable();
        const parallelRunsUpdateSpy = jest.spyOn(takeoffMeasureFacade, 'parallelRunsUpdated');

        const { fixture } = setupFixture();
        fixture.detectChanges();

        takeoffMeasureSubject.next({ parallelRuns: 6 } as any);
        fixture.detectChanges();

        expect(parallelRunsUpdateSpy).not.toHaveBeenCalled();
      });
    });

    describe('Visibility', () => {
      it('should show the Parallel Runs control when isParallelRunsVisible is true', () => {
        const { fixture, component } = setupFixture();
        component.isParallelRunsVisible = true;
        fixture.detectChanges();

        const parallelRunsDiv = fixture.debugElement.query(By.css('.parallel-runs-div'));

        expect(parallelRunsDiv).not.toBeNull();
      });

      it('should hide the Parallel Runs control when isParallelRunsVisible is false', () => {
        const { fixture, component } = setupFixture();
        component.isParallelRunsVisible = false;
        fixture.detectChanges();

        const parallelRunsDiv = fixture.debugElement.query(By.css('.parallel-runs-div'));

        expect(parallelRunsDiv).toBeNull();
      });
    });
  });

  it('ngAfterViewInit shoud be focus Count input when isFocused is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(TakeoffMeasureComponent);
    const component = fixture.componentInstance;
    component.isFocused = true;
    component.takeoffForm = new FormGroup({});
    component.countInput = <any>{ instance: { focus() {} } };
    const countFocusSpy = jest.spyOn(component.countInput.instance, 'focus');
    component.measureForm.controls.measureType.setValue(ItemMeasureType.Count);

    component.ngAfterViewInit();
    tick(1000);
    expect(countFocusSpy).toHaveBeenCalled();
  }));
});
