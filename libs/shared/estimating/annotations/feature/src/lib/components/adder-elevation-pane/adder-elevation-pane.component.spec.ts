import { SimpleChange } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxNumberBoxModule, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { AdderElevationPaneComponent } from './adder-elevation-pane.component';
import { MockModule } from 'ng-mocks';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

describe('AdderElevationPaneComponent', () => {
  let component: AdderElevationPaneComponent;
  let fixture: ComponentFixture<AdderElevationPaneComponent>;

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
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdderElevationPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onFocusIn()', () => {
    it('should select the whole value so it will be overwritten when the box is typed in', () => {
     // Arrange
     const mockParentEl = document.createElement("div");
     const mockEl = document.createElement("input");
     mockEl.className = "dx-texteditor-input";
     mockEl.value = "1234";
     mockParentEl.appendChild(mockEl);
     jest.spyOn(mockEl, "select");
 
     // Act
     component.onFocusIn({ element: mockParentEl });
 
     // Assert
     expect(mockEl.select).toHaveBeenCalled();
    });
  });

  describe('ngOnChanges()', () => {
    it('should update the form value for adderElevation form group input value change', () => {
      const changesObj = {
        adderOrElevationValue: new SimpleChange(42.89, 50.89, false),
      };
      const buttonElement = fixture.debugElement.query(By.css('#commitButton'));

      component.ngOnChanges(changesObj);
      fixture.detectChanges();

      expect(component.adderElevationForm.value).toEqual({ adderOrElevationValue: 50.89 });
    });

    ['foo', false, {}, null, undefined, []].forEach((inputValue) => {
      it(`should do nothing if the incoming value is non-numeric such as: ${JSON.stringify(
        inputValue
      )} in Adder mode`, () => {
        component.adderElevationControl.setValue(-1.11);
        const changesObj = {
          adderOrElevationValue: new SimpleChange(42.89, inputValue, false),
        };

        component.ngOnChanges(changesObj);
        fixture.detectChanges();

        expect(component.adderElevationForm.value).toEqual({ adderOrElevationValue: -1.11 });
      });

      [true, false].forEach((openPane) => {
        it(`should ${openPane ? '' : 'not'} focus the number input when ${
          openPane ? 'open' : 'close'
        } the pane`, fakeAsync(() => {
          const changes = {
            paneOpen: new SimpleChange(false, openPane, true),
          };

          jest.spyOn(component.adderElevationNumberInput.instance, 'focus');

          component.ngOnChanges(changes);
          fixture.detectChanges();

          tick(11);

          if (openPane) {
            expect(component.adderElevationNumberInput.instance.focus).toHaveBeenCalled();
          } else {
            expect(component.adderElevationNumberInput.instance.focus).not.toHaveBeenCalled();
          }
        }));
      });
    });

    it('should update the form value and disable the commit button if in elevation mode and the adderOrElevationvalue is null', () => {
      component.adderElevationMode = 'Elevation';
      const changesObj = {
        adderOrElevationValue: new SimpleChange(42.89, null, false),
      };
      const buttonElement = fixture.debugElement.query(By.css('#commitButton'));

      component.ngOnChanges(changesObj);
      fixture.detectChanges();

      expect(component.adderElevationForm.value).toEqual({ adderOrElevationValue: null });
      expect(buttonElement.nativeElement.disabled).toEqual(true);
    });
  });

  describe('ngOnInit()', () => {
    it('should initialise form value for adderElevation form group, setting the adderOrElevationValue to the input value', () => {
      component.adderOrElevationValue = 42.89;
      component.ngOnInit();
      expect(component.adderElevationForm.value).toEqual({ adderOrElevationValue: 42.89 });
    });

    it('should set the form value to null if adderOrElevationValue is null and adderElevationMode is elevation', () => {
      component.adderElevationMode = 'Elevation';
      component.adderOrElevationValue = null;
      component.ngOnInit();
      expect(component.adderElevationForm.value).toEqual({ adderOrElevationValue: null });
    });

    it('should set the form value to null if adderOrElevationValue is 0 and adderElevationMode is elevation', () => {
      component.adderElevationMode = 'Elevation';
      component.adderOrElevationValue = 0;
      component.ngOnInit();
      expect(component.adderElevationForm.value).toEqual({ adderOrElevationValue: null });
    });
  });

  describe('Form Validators', () => {
    describe('Validators For BOTH Adder Mode and Elevation Mode', () => {
      [null, '', undefined].forEach((inputValue) => {
        it(`should error if no value entered or contains falsy values such as: ${inputValue}`, async () => {
          component.adderElevationControl.setValue(inputValue);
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
          component.adderElevationMode = 'Adder';
          component.ngOnInit(); // ensure validators are updated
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
          component.adderElevationMode = 'Adder';
          component.ngOnInit(); // ensure validators are updated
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
          component.adderElevationMode = 'Elevation';
          component.ngOnInit(); // ensure validators are updated
          fixture.detectChanges();

          const commitButton: HTMLButtonElement = fixture.debugElement.nativeElement.querySelector('#commitButton');

          component.commitButtonDisabled = false;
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
      component.adderElevationMode = 'Elevation';
      component.ngOnInit(); // ensure validators are updated

      fixture.detectChanges();

      const commitButton: HTMLButtonElement = fixture.debugElement.nativeElement.querySelector('#commitButton');

      component.adderElevationControl.setValue('10');
      component.commitButtonDisabled = true;
      fixture.detectChanges();
      await fixture.whenStable();

      expect(commitButton.disabled).toEqual(true);
      expect(component.adderElevationForm.valid).toEqual(true);
    });
  });

  describe('onSubmit()', () => {
    it('should emit value of the input control and disable the commit button', () => {
      jest.spyOn(component.valueSubmitted, 'emit');
      component.commitButtonDisabled = false;
      component.adderElevationControl.setValue(25.06);

      component.onSubmit();

      expect(component.commitButtonDisabled).toBe(true);
      expect(component.valueSubmitted.emit).toHaveBeenCalledWith(25.06);
    });
  });

  describe('Commit Button', () => {
    it('should call onSubmit() when clicked', async () => {
      jest.spyOn(component, 'onSubmit');
      const buttonElement = fixture.debugElement.query(By.css('#commitButton'));

      buttonElement.triggerEventHandler('click', null);
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.onSubmit).toHaveBeenCalled();
    });
  });

  describe('enableCommitButton', () => {
    it('should set commitButtonDisabled to false', async () => {
      component.commitButtonDisabled = true;

      component.enableCommitButton();

      expect(component.commitButtonDisabled).toBe(false);
    });
  });

  describe('onValueChanged', () => {
    it('should set the adder-elevation form value and enable the commit button.', async () => {
      const valueSpy = jest.spyOn(component.adderElevationControl, 'setValue');

      component.commitButtonDisabled = true;
      component.onValueChanged({ value: -42 });

      expect(valueSpy).toHaveBeenCalledWith(-42);
      expect(component.commitButtonDisabled).toBe(false);
    });
  });
});
