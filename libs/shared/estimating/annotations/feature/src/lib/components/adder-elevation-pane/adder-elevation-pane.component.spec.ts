import { signal } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasSettings, verticalLength } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxNumberBoxModule, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockModule, MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { AdderElevationPaneComponent } from './adder-elevation-pane.component';

validateDevExtremeLicense();

describe('AdderElevationPaneComponent', () => {
  let component: AdderElevationPaneComponent;
  let fixture: ComponentFixture<AdderElevationPaneComponent>;
  let annotationsFacade: AnnotationsFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let stateService: StateService;

  annotationsFacade = MockService(AnnotationsFacade, {
    currentAdderOrElevationValue: signal(null as number),
  });
  spyOnAllFunctions(annotationsFacade);

  sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
    isAdderElevationPaneVisible: signal(false),
    canvasTool: signal(undefined),
  });

  stateService = MockService(StateService, {
    canvasSettings: signal({ verticalLength: verticalLength.adder, adderValue: 0 } as CanvasSettings),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        FormsModule,
        ReactiveFormsModule,
        MockModule(DxTooltipModule),
        MockModule(DxTemplateModule),
        DxNumberBoxModule,
      ],
      declarations: [AdderElevationPaneComponent],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: StateService, useValue: stateService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AdderElevationPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('constructor()', () => {
    it(`should update the form with the value from the settings if the current adder elevation pane value is not defined and the adder or elevation mode is ${verticalLength.adder}`, () => {
      jest.spyOn(annotationsFacade, 'currentAdderOrElevationValue').mockImplementation(signal(null));
      const canvasSettings = signal({ verticalLength: verticalLength.adder, adderValue: 4 } as CanvasSettings);
      jest.spyOn(stateService, 'canvasSettings').mockImplementation(canvasSettings);

      createComponent();
      jest.spyOn(component.adderElevationForm, 'patchValue');

      canvasSettings.set({ verticalLength: verticalLength.adder, adderValue: 5 } as CanvasSettings);
      fixture.detectChanges();

      expect(component.adderElevationForm.patchValue).toHaveBeenCalledWith({ adderOrElevationValue: 5 });
    });

    it(`should update the form with the value from current adder elevation pane if the value is defined and the adder or elevation mode is ${verticalLength.adder}`, () => {
      const currentAdderOrElevationValue = signal(null);
      jest.spyOn(annotationsFacade, 'currentAdderOrElevationValue').mockImplementation(currentAdderOrElevationValue);
      jest
        .spyOn(stateService, 'canvasSettings')
        .mockImplementation(signal({ verticalLength: verticalLength.adder, adderValue: 4 } as CanvasSettings));

      createComponent();
      jest.spyOn(component.adderElevationForm, 'patchValue');

      currentAdderOrElevationValue.set(10);
      fixture.detectChanges();

      expect(component.adderElevationForm.patchValue).toHaveBeenCalledWith({ adderOrElevationValue: 10 });
    });

    it(`should update the form with the value from current adder elevation pane if the adder or elevation mode is ${verticalLength.elevation}`, () => {
      const currentAdderOrElevationValue = signal(null);
      jest.spyOn(annotationsFacade, 'currentAdderOrElevationValue').mockImplementation(currentAdderOrElevationValue);
      jest
        .spyOn(stateService, 'canvasSettings')
        .mockReturnValue({ verticalLength: verticalLength.elevation } as CanvasSettings);

      createComponent();
      jest.spyOn(component.adderElevationForm, 'patchValue').mockImplementation();

      currentAdderOrElevationValue.set(10);
      fixture.detectChanges();

      expect(component.adderElevationForm.patchValue).toHaveBeenCalledWith({ adderOrElevationValue: 10 });
    });

    it('should open the adder or elevation pane', fakeAsync(() => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'isAdderElevationPaneVisible').mockReturnValue(true);

      createComponent();
      jest.spyOn(component.adderElevationNumberInput.instance, 'focus');

      flush();
      expect(component.adderElevationNumberInput.instance.focus).toHaveBeenCalled();
    }));

    it('should not open the adder or elevation pane', fakeAsync(() => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'isAdderElevationPaneVisible').mockReturnValue(false);

      createComponent();
      Object.assign(component, {
        adderElevationNumberInput: { instance: { focus: jest.fn() } },
      });

      flush();
      expect(component.adderElevationNumberInput.instance.focus).not.toHaveBeenCalled();
    }));

    it(`should enable the commit button if the canvas tool is length takeoff, the adder or elevation mode is ${verticalLength.elevation} and the adder or elevation value is not null or 0`, () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'canvasTool').mockReturnValue({ name: AnnotationGroupType.lengthTakeoff });
      jest
        .spyOn(stateService, 'canvasSettings')
        .mockReturnValue({ verticalLength: verticalLength.elevation } as CanvasSettings);
      jest.spyOn(annotationsFacade, 'currentAdderOrElevationValue').mockReturnValue(10);

      createComponent();

      expect(component.commitButtonEnabled).toBe(true);
    });

    it('should not enable the commit button if the canvas tool is not length takeoff', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'canvasTool').mockReturnValue({ name: AnnotationGroupType.arrow });
      jest
        .spyOn(stateService, 'canvasSettings')
        .mockReturnValue({ verticalLength: verticalLength.elevation } as CanvasSettings);
      jest.spyOn(annotationsFacade, 'currentAdderOrElevationValue').mockReturnValue(10);

      createComponent();

      expect(component.commitButtonEnabled).toBe(false);
    });

    it(`should not enable the commit button if the adder or elevation mode is ${verticalLength.adder}`, () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'canvasTool').mockReturnValue({ name: AnnotationGroupType.lengthTakeoff });
      jest
        .spyOn(stateService, 'canvasSettings')
        .mockReturnValue({ verticalLength: verticalLength.adder } as CanvasSettings);
      jest.spyOn(annotationsFacade, 'currentAdderOrElevationValue').mockReturnValue(10);

      createComponent();

      expect(component.commitButtonEnabled).toBe(false);
    });

    [{ currentAdderOrElevationValue: null }, { currentAdderOrElevationValue: 0 }].forEach(
      ({ currentAdderOrElevationValue }) => {
        it(`should not enable the commit button if the adder or elevation value is ${currentAdderOrElevationValue}`, () => {
          jest
            .spyOn(sharedGraphicalTakeoffApi, 'canvasTool')
            .mockReturnValue({ name: AnnotationGroupType.lengthTakeoff });
          jest
            .spyOn(stateService, 'canvasSettings')
            .mockReturnValue({ verticalLength: verticalLength.elevation } as CanvasSettings);
          jest.spyOn(annotationsFacade, 'currentAdderOrElevationValue').mockReturnValue(currentAdderOrElevationValue);

          createComponent();

          expect(component.commitButtonEnabled).toBe(false);
        });
      }
    );
  });

  describe('onFocusIn()', () => {
    it('should select the whole value so it will be overwritten when the box is typed in', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'isAdderElevationPaneVisible').mockReturnValue(true);
      // Arrange
      const mockParentEl = document.createElement('div');
      const mockEl = document.createElement('input');
      mockEl.className = 'dx-texteditor-input';
      mockEl.value = '1234';
      mockParentEl.appendChild(mockEl);
      jest.spyOn(mockEl, 'select');

      // Act
      createComponent().onFocusIn({ element: mockParentEl });

      // Assert
      expect(mockEl.select).toHaveBeenCalled();
    });
  });

  describe('ngOnInit()', () => {
    it('should initialise form value for adderElevation form group, setting the adderOrElevationValue to the input value', () => {
      createComponent().adderOrElevationValue = 42.89;
      component.ngOnInit();
      expect(component.adderElevationForm.value).toEqual({ adderOrElevationValue: 42.89 });
    });

    it('should set the form value to null if adderOrElevationValue is null and adderElevationMode is elevation', () => {
      jest
        .spyOn(stateService, 'canvasSettings')
        .mockReturnValue({ verticalLength: verticalLength.elevation } as CanvasSettings);

      createComponent().ngOnInit();
      component.adderOrElevationValue = null;
      fixture.detectChanges();

      expect(component.adderElevationForm.value).toEqual({ adderOrElevationValue: null });
    });

    it('should set the form value to null if adderOrElevationValue is 0 and adderElevationMode is elevation', () => {
      jest
        .spyOn(stateService, 'canvasSettings')
        .mockReturnValue({ verticalLength: verticalLength.elevation } as CanvasSettings);

      createComponent().ngOnInit();
      component.adderOrElevationValue = 0;
      fixture.detectChanges();

      expect(component.adderElevationForm.value).toEqual({ adderOrElevationValue: null });
    });
  });

  describe('Form Validators', () => {
    describe('Validators For BOTH Adder Mode and Elevation Mode', () => {
      [null, '', undefined].forEach((inputValue) => {
        it(`should error if no value entered or contains falsy values such as: ${inputValue}`, async () => {
          createComponent().adderElevationControl.setValue(inputValue);
          fixture.detectChanges();
          await fixture.whenStable();

          expect(component.adderElevationForm.valid).toBe(false);
          expect(component.adderElevationControl.errors).not.toBeNull();
          expect(component.adderElevationControl.errors.required).toBeTruthy();
        });
      });
    });

    describe('Adder Mode Validators (allow positive, non-zero values, lower than the max)', () => {
      ['0.0', '-12.32', '-42', '9999999999'].forEach((inputValue) => {
        it(`should error when input value is ${inputValue} and disable the commit button`, async () => {
          jest.spyOn(sharedGraphicalTakeoffApi, 'isAdderElevationPaneVisible').mockReturnValue(true);
          jest
            .spyOn(stateService, 'canvasSettings')
            .mockReturnValue({ verticalLength: verticalLength.adder } as CanvasSettings);
          createComponent().ngOnInit(); // ensure validators are updated
          fixture.detectChanges();

          const commitButton: HTMLButtonElement = fixture.debugElement.nativeElement.querySelector('#commitButton');

          component.adderElevationControl.setValue(inputValue);
          fixture.detectChanges();
          await fixture.whenStable();

          expect(commitButton.disabled).toEqual(true);
          expect(component.adderElevationForm.valid).toEqual(false);
        });
      });

      ['0.01', '15.45', '42', '9999'].forEach((inputValue) => {
        it(`should not error when input value is ${inputValue} and enable the commit button`, async () => {
          jest.spyOn(sharedGraphicalTakeoffApi, 'isAdderElevationPaneVisible').mockReturnValue(true);
          jest
            .spyOn(stateService, 'canvasSettings')
            .mockReturnValue({ verticalLength: verticalLength.adder } as CanvasSettings);
          createComponent().ngOnInit(); // ensure validators are updated
          fixture.detectChanges();

          const commitButton: HTMLButtonElement = fixture.debugElement.nativeElement.querySelector('#commitButton');

          component.adderElevationControl.setValue(inputValue);
          fixture.detectChanges();
          await fixture.whenStable();

          expect(commitButton.disabled).toEqual(false);
          expect(component.adderElevationForm.valid).toEqual(true);
        });
      });
    });

    describe('Elevation Mode Validators (allow positive and negative values including zero)', () => {
      ['0.01', '15.45', '42', '0.0', '-12.32', '-42', '-9999', '9999'].forEach((inputValue) => {
        it(`should not error when input value is ${inputValue} and enable the commit button if commitButtonDisabled is false`, async () => {
          jest.spyOn(sharedGraphicalTakeoffApi, 'isAdderElevationPaneVisible').mockReturnValue(true);
          jest
            .spyOn(stateService, 'canvasSettings')
            .mockReturnValue({ verticalLength: verticalLength.elevation } as CanvasSettings);
          createComponent().ngOnInit(); // ensure validators are updated
          fixture.detectChanges();

          const commitButton: HTMLButtonElement = fixture.debugElement.nativeElement.querySelector('#commitButton');

          component.commitButtonEnabled = true;
          component.adderElevationControl.setValue(inputValue);
          fixture.detectChanges();
          await fixture.whenStable();

          expect(commitButton.disabled).toEqual(false);
          expect(component.adderElevationForm.valid).toEqual(true);
        });
      });
    });
  });

  describe('commitButtonDisabled', () => {
    it('should disable the commit button even if the input is valid', async () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'isAdderElevationPaneVisible').mockReturnValue(true);
      jest
        .spyOn(stateService, 'canvasSettings')
        .mockReturnValue({ verticalLength: verticalLength.elevation } as CanvasSettings);
      createComponent().ngOnInit(); // ensure validators are updated

      fixture.detectChanges();

      const commitButton: HTMLButtonElement = fixture.debugElement.nativeElement.querySelector('#commitButton');

      component.adderElevationControl.setValue('10');
      component.commitButtonEnabled = false;
      fixture.detectChanges();
      await fixture.whenStable();

      expect(commitButton.disabled).toEqual(true);
      expect(component.adderElevationForm.valid).toEqual(true);
    });
  });

  describe('onSubmit()', () => {
    it('should update the current adder or elevation value and disable the commit button', () => {
      createComponent();
      component.adderElevationControl.setValue(25.06);
      component.onSubmit();

      expect(component.commitButtonEnabled).toBe(false);
      expect(annotationsFacade.updateCurrentAdderOrElevationValue).toHaveBeenCalledWith(25.06);
    });
  });

  describe('Commit Button', () => {
    it('should call onSubmit() when clicked', async () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'isAdderElevationPaneVisible').mockReturnValue(true);
      createComponent();
      jest.spyOn(component, 'onSubmit');
      const buttonElement = fixture.debugElement.query(By.css('#commitButton'));

      buttonElement.triggerEventHandler('click', null);
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.onSubmit).toHaveBeenCalled();
    });
  });

  describe('onValueChanged', () => {
    it('should set the adder-elevation form value and enable the commit button.', async () => {
      createComponent();
      jest.spyOn(component.adderElevationControl, 'setValue');
      component.onValueChanged({ value: -42 });

      expect(component.commitButtonEnabled).toBe(true);
      expect(component.adderElevationControl.setValue).toHaveBeenCalledWith(-42);
    });
  });
});
