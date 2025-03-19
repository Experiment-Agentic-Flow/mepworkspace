import { signal } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { CanvasSettings, verticalLength } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxNumberBoxComponent, DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { AdderElevationPaneComponent } from './adder-elevation-pane.component';

validateDevExtremeLicense();

describe('AdderElevationPaneComponent', () => {
  let component: AdderElevationPaneComponent;
  let fixture: ComponentFixture<AdderElevationPaneComponent>;
  let annotationsFacade: AnnotationsFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let stateService: StateService;

  annotationsFacade = MockService(AnnotationsFacade);
  spyOnAllFunctions(annotationsFacade);

  sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
    canvasTool: signal(undefined),
    adderOrElevationValue: signal(0),
    verticalLengthEnabled: signal(false),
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
      ],
      declarations: [
        AdderElevationPaneComponent,
        MockComponent(DxTooltipComponent),
        MockComponent(DxNumberBoxComponent),
        MockDirective(DxTemplateDirective),
      ],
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
    if (component.adderElevationNumberInput) {
      Object.assign(component.adderElevationNumberInput, {
        instance: { focus: jest.fn() },
      });
    }
    return component;
  }

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  describe('constructor()', () => {
    it('should open the adder or elevation pane', fakeAsync(() => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'verticalLengthEnabled').mockReturnValue(true);

      createComponent();

      flush();
      expect(component.adderElevationNumberInput.instance.focus).toHaveBeenCalled();
    }));

    it('should not open the adder or elevation pane', fakeAsync(() => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'verticalLengthEnabled').mockReturnValue(false);

      createComponent();
      Object.assign(component, {
        adderElevationNumberInput: { instance: { focus: jest.fn() } },
      });

      flush();
      expect(component.adderElevationNumberInput.instance.focus).not.toHaveBeenCalled();
    }));
  });

  describe('commitButtonEnabled', () => {
    it('should enable the commit button if the value from the pane is different from the current value', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'adderOrElevationValue').mockReturnValue(10);

      createComponent();
      component.adderElevationControl.setValue(5);
      fixture.detectChanges();

      expect(component.commitButtonEnabled()).toBe(true);
    });

    it('should not enable the commit button if the value from the pane is the same value as the current value', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'adderOrElevationValue').mockReturnValue(10);

      createComponent();
      component.adderElevationControl.setValue(10);
      fixture.detectChanges();

      expect(component.commitButtonEnabled()).toEqual(false);
    });
  });

  describe('onFocusIn()', () => {
    it('should select the whole value so it will be overwritten when the box is typed in', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'verticalLengthEnabled').mockReturnValue(true);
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

  describe('adderElevationForm()', () => {
    it('should initialize form value for adderElevation form group, setting the adderOrElevationValue to the input value', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'adderOrElevationValue').mockImplementation(signal(42.89));

      createComponent();

      expect(component.adderElevationForm.value).toEqual({ adderOrElevationValue: 42.89 });
    });

    describe('Form Validators', () => {
      describe('Validators For BOTH Adder Mode and Elevation Mode', () => {
        [null, undefined].forEach((inputValue) => {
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
        [0.0, -12.32, -42, 9999999999].forEach((inputValue) => {
          it(`should error when input value is ${inputValue} and disable the commit button`, async () => {
            jest.spyOn(sharedGraphicalTakeoffApi, 'verticalLengthEnabled').mockReturnValue(true);
            jest
              .spyOn(stateService, 'canvasSettings')
              .mockReturnValue({ verticalLength: verticalLength.adder } as CanvasSettings);

            createComponent();

            const commitButton: HTMLButtonElement = fixture.debugElement.nativeElement.querySelector('#commitButton');

            component.adderElevationControl.setValue(inputValue);
            fixture.detectChanges();
            await fixture.whenStable();

            expect(commitButton.disabled).toEqual(true);
            expect(component.adderElevationForm.valid).toEqual(false);
          });
        });

        [0.01, 15.45, 42, 9999].forEach((inputValue) => {
          it(`should not error when input value is ${inputValue}`, async () => {
            jest.spyOn(sharedGraphicalTakeoffApi, 'verticalLengthEnabled').mockReturnValue(true);
            jest
              .spyOn(stateService, 'canvasSettings')
              .mockReturnValue({ verticalLength: verticalLength.adder } as CanvasSettings);

            createComponent();

            component.adderElevationControl.setValue(inputValue);
            fixture.detectChanges();
            await fixture.whenStable();

            expect(component.adderElevationForm.valid).toEqual(true);
          });
        });
      });

      describe('Elevation Mode Validators (allow positive and negative values including zero)', () => {
        [0.01, 15.45, 42, 0.0, -12.32, -42, -9999, 9999].forEach((inputValue) => {
          it(`should not error when input value is ${inputValue}`, async () => {
            jest.spyOn(sharedGraphicalTakeoffApi, 'verticalLengthEnabled').mockReturnValue(true);
            jest
              .spyOn(stateService, 'canvasSettings')
              .mockReturnValue({ verticalLength: verticalLength.elevation } as CanvasSettings);

            createComponent();

            component.adderElevationControl.setValue(inputValue);
            fixture.detectChanges();
            await fixture.whenStable();

            expect(component.adderElevationForm.valid).toEqual(true);
          });
        });
      });
    });
  });

  describe('commitButtonDisabled', () => {
    it('should disable the commit button even if the input is valid', async () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'verticalLengthEnabled').mockReturnValue(true);
      jest.spyOn(sharedGraphicalTakeoffApi, 'adderOrElevationValue').mockReturnValue(5);
      jest
        .spyOn(stateService, 'canvasSettings')
        .mockReturnValue({ verticalLength: verticalLength.elevation } as CanvasSettings);
      createComponent();

      const commitButton: HTMLButtonElement = fixture.debugElement.nativeElement.querySelector('#commitButton');

      component.adderElevationControl.setValue(5);
      fixture.detectChanges();
      await fixture.whenStable();

      expect(commitButton.disabled).toEqual(true);
      expect(component.adderElevationForm.valid).toEqual(true);
    });
  });

  describe('onSubmit()', () => {
    it('should update the current adder or elevation value', () => {
      createComponent();
      component.adderElevationControl.setValue(25.06);
      component.onSubmit();

      expect(annotationsFacade.updateCurrentAdderOrElevationValue).toHaveBeenCalledWith(25.06);
    });
  });

  describe('Commit Button', () => {
    it('should call onSubmit() when clicked', async () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'verticalLengthEnabled').mockReturnValue(true);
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

      expect(component.commitButtonEnabled()).toBe(true);
      expect(component.adderElevationControl.setValue).toHaveBeenCalledWith(-42);
    });
  });
});
