import { getDebugNode } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DevExtremeModule, DxPopupComponent } from 'devextreme-angular';

import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ManageProjectComponent } from './manage-project.component';
import { By } from '@angular/platform-browser';

describe('ManageProjectComponent', () => {
  let component: ManageProjectComponent;
  let fixture: ComponentFixture<ManageProjectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DevExtremeModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule],
      declarations: [ ManageProjectComponent ],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        }
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('closePopup should emit and reset form', () => {
    spyOn(component.close, 'emit');
    spyOn(component.projectForm, 'reset');

    component.closePopUp();

    expect(component.close.emit).toHaveBeenCalled();
    expect(component.projectForm.reset).toHaveBeenCalled();
  });

  describe('onShown()', () => {
    it('should (re)set project form submitted status to false', () => {
      component.projectNameInput = { nativeElement: { focus(){} } };
      component.isFormSubmitted = true;

      component.onShown();

      expect(component.isFormSubmitted).toEqual(false);
    });

    it('should focus on projectNameInput nativeElement', () => {
      component.isPopUpVisible = true;
      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: any = popupInstance.instance.content();
      const element = content.querySelector('#projectName');
      element.focus = jasmine.createSpy('focus');

      fixture.componentInstance.onShown();

      expect(element.focus).toHaveBeenCalled();
    });
  });

  describe('invalidProjectName()', () => {
    [
      { invalid: true, formSubmitted: true, expected: true },
      { invalid: true, formSubmitted: false, expected: false },
      { invalid: false, formSubmitted: true, expected: false },
      { invalid: false, formSubmitted: false, expected: false }
    ]
    .forEach(({ invalid, formSubmitted, expected }) => {
      it(`should return ${expected} when 'invalid' is ${invalid} and 'isFormSubmitted' is ${formSubmitted}`, () => {
        component.isFormSubmitted = formSubmitted;
        component.projectForm = <any>{ get(){} };
        const mockControl = <any>{ invalid: invalid };
        const getSpy = spyOn(component.projectForm, 'get').and.returnValue(mockControl);

        const result = component.invalidProjectName();

        expect(result).toBe(expected);
        expect(getSpy).toHaveBeenCalledWith('projectName');
      });
    });
  });

  describe('whitespaceValidator()', () => {
    [
      { control: null, expected: { whitespace: true } },
      { control: { value: null }, expected: { whitespace: true } },
      { control: { value: '   ' }, expected: { whitespace: true } },
      { control: { value: '' }, expected: { whitespace: true } }
    ]
    .forEach(({ control, expected }) => {
      it(`should return an error when project name is falsy or whitespace`, () => {
        const mockControl = <any>control;
        const result = component.whitespaceValidator(mockControl);
        expect(result).toEqual(expected);
      });
    });

    [
      { control: { value: 'asdf' }, expected: null },
      { control: { value: '   asdf    qwerty    ' }, expected: null }
    ]
    .forEach(({ control, expected }) => {
      it(`should return null when project name is valid`, () => {
        const mockControl = <any>control;
        const result = component.whitespaceValidator(mockControl);
        expect(result).toBe(expected);
      });
    });
  });

  describe('onSubmit()', () => {
    it('should be called when create button is clicked', () => {
      const submitSpy = spyOn(component, 'onSubmit');
      component.projectForm.setErrors({ whitespace: true });
      component.isPopUpVisible = true;
      fixture.detectChanges();

      const debugElement = fixture.debugElement.query(By.css('#btnCreateProject'));
      debugElement.nativeElement.click(new Event('click'));

      expect(submitSpy).toHaveBeenCalled();
    });

    it('should be called on enter key', () => {
      const submitSpy = spyOn(component, 'onSubmit');
      component.projectForm.setErrors({ whitespace: true });
      component.isPopUpVisible = true;
      fixture.detectChanges();

      const debugForm = fixture.debugElement.query(By.css('#projectForm'));
      const nativeForm = debugForm.nativeElement;
      const enterKeySubmit = new KeyboardEvent('submit', { key: "Enter", code: '13' });
      nativeForm.dispatchEvent(enterKeySubmit);

      expect(submitSpy).toHaveBeenCalled();
    });

    it('should set form submitted status to true if the form is invalid', () => {
      component.projectForm = <any>{ invalid: true };
      component.isFormSubmitted = false;
      spyOn(component, "closePopUp");

      component.onSubmit({});

      expect(component.isFormSubmitted).toEqual(true);
    });

    it('should set form submitted status to false if the form is valid', () => {
      component.projectForm = <any>{ invalid: false };
      component.isFormSubmitted = true;
      spyOn(component, "closePopUp");

      component.onSubmit({});

      expect(component.isFormSubmitted).toEqual(false);
    });

    it('should NOT proceed with form submission if form is invalid', () => {
      component.projectForm = <any>{ invalid: true };
      const popSpy = spyOn(component, "closePopUp");

      component.onSubmit({});

      expect(popSpy).not.toHaveBeenCalled();
    });

    it('should proceed with form submission if form is valid', () => {
      component.projectForm = <any>{ invalid: false };
      const popSpy = spyOn(component, "closePopUp");

      component.onSubmit({});

      expect(popSpy).toHaveBeenCalled();
    });
  });
});
