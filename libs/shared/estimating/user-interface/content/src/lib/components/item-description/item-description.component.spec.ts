import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ItemDescriptionComponent } from './item-description.component';

describe('ItemDescriptionComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        ReactiveFormsModule
      ],
      declarations: [ItemDescriptionComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  beforeEach(() => {});

  const setupFixture = () => {
    const fixture = TestBed.createComponent(ItemDescriptionComponent);
    fixture.detectChanges();
    return fixture;
  };

  const descriptionElementQuery = <T>(fixture) =>
    fixture.debugElement.query(By.css(`[data-test-input='itemDescription']`)).nativeElement as T;

  it('should create', () => {
    const fixture = setupFixture();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display a translated field heading', () => {
    const fixture = setupFixture();
    const fieldLabel = fixture.debugElement.query(By.css(`[data-test-label='itemDescription']`))
      .nativeElement as HTMLLabelElement;

    expect(fieldLabel.textContent).toEqual('en.sharedEstimatingUserInterfaceContent.itemDescription.itemDescription ');
  });

  it('should display a required asterisk when configured as required', () => {
    const fixture = setupFixture();
    fixture.componentInstance.isRequired = true;
    fixture.detectChanges();

    const fieldHeading = fixture.debugElement.query(By.css(`[data-test-label='itemDescription']`))
      .nativeElement as HTMLLabelElement;

    expect(fieldHeading.classList).toContain('theme-input-required-asterisk');
  });

  it('should NOT display a required asterisk when configured as optional', () => {
    const fixture = setupFixture();
    fixture.detectChanges();

    const fieldHeading = fixture.debugElement.query(By.css(`[data-test-label='itemDescription']`))
      .nativeElement as HTMLLabelElement;

    expect(fieldHeading.classList).not.toContain('theme-input-required-asterisk');
  });

  describe('Non-editable description (i.e. label)', () => {
    it('should ONLY display the description as a label', () => {
      const fixture = setupFixture();
      fixture.componentInstance.description = 'item-description';
      const component = fixture.componentInstance;
      component.isEditable = false;
      fixture.detectChanges();

      let textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemDescription']`))
        .nativeElement as HTMLDivElement;
      expect(textElement.innerText).toEqual('item-description');

      textElement = fixture.debugElement.query(By.css(`[id='itemDescriptionInput']`))?.nativeElement;
      expect(textElement).not.toBeDefined();

      textElement = fixture.debugElement.query(By.css(`[id='itemDescriptionTextArea']`))?.nativeElement;
      expect(textElement).not.toBeDefined();
    });

    it('should display "--" when no description exists', () => {
      const fixture = setupFixture();
      fixture.detectChanges();

      const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemDescription']`))
        .nativeElement as HTMLDivElement;
      expect(textElement.textContent).toEqual(' -- ');
    });
  });

  describe('Single line description (i.e. input control)', () => {
    let fixture: ComponentFixture<ItemDescriptionComponent>;
    beforeEach(() => {
      fixture = setupFixture();
      const component = fixture.componentInstance;
      component.isEditable = true;
      component.isMultiLine = false;
    });

    it('should ONLY display the input control', () => {
      fixture.detectChanges();
      const inputElements = fixture.debugElement.queryAll(By.css(`[data-test-input='itemDescription']`));
      const infoTextElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemDescription']`));

      expect(inputElements.length).toEqual(1);
      expect(inputElements[0].nativeElement).toBeInstanceOf(HTMLInputElement);
      expect(infoTextElement).toBeNull();
    });

    it('should display the description value', () => {
      fixture.componentInstance.description = 'item-description';
      fixture.detectChanges();

      const descriptionElement = descriptionElementQuery<HTMLInputElement>(fixture);

      expect(descriptionElement.value).toEqual('item-description');
    });

    it('should display default placeholder text', () => {
      fixture.detectChanges();

      const descriptionElement = descriptionElementQuery<HTMLInputElement>(fixture);

      expect(descriptionElement.placeholder).toEqual(
        'en.sharedEstimatingUserInterfaceContent.itemDescription.placeholder'
      );
    });

    it('should have a maximum character limit', () => {
      fixture.detectChanges();

      const descriptionElement = descriptionElementQuery<HTMLInputElement>(fixture);

      expect(descriptionElement.maxLength).toEqual(100);
    });

    it('should display as invalid when required validation has failed and the control is dirty', () => {
      fixture.componentInstance.isRequired = true;
      fixture.detectChanges();

      fixture.componentInstance.validate({ dirty: true, value: '' } as AbstractControl);
      fixture.detectChanges();
      const descriptionElement = descriptionElementQuery<HTMLInputElement>(fixture);

      expect(descriptionElement.classList).toContain('invalid');
    });

    it('should NOT display as invalid when required validation has failed and the control is not dirty', () => {
      fixture.componentInstance.isRequired = true;
      fixture.detectChanges();

      fixture.componentInstance.validate({ dirty: false, value: '' } as AbstractControl);
      fixture.detectChanges();
      const descriptionElement = descriptionElementQuery<HTMLInputElement>(fixture);

      expect(descriptionElement.classList).not.toContain('invalid');
    });
  });

  describe('Editable multi-line description (i.e. text area control)', () => {
    let fixture: ComponentFixture<ItemDescriptionComponent>;
    beforeEach(() => {
      fixture = setupFixture();
      const component = fixture.componentInstance;
      component.isEditable = true;
      component.isMultiLine = true;
    });

    it('should ONLY display the textArea control', () => {
      fixture.detectChanges();

      const inputElements = fixture.debugElement.queryAll(By.css(`[data-test-input='itemDescription']`));
      const infoTextElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemDescription']`));

      expect(inputElements.length).toEqual(1);
      expect(inputElements[0].nativeElement).toBeInstanceOf(HTMLTextAreaElement);
      expect(infoTextElement).toBeNull();
    });

    it('should display the description value', () => {
      fixture.componentInstance.description = 'item-description';
      fixture.detectChanges();

      const descriptionElement = descriptionElementQuery<HTMLTextAreaElement>(fixture);

      expect(descriptionElement.value).toEqual('item-description');
    });

    it('should display default placeholder text', () => {
      fixture.detectChanges();

      const descriptionElement = descriptionElementQuery<HTMLTextAreaElement>(fixture);

      expect(descriptionElement.placeholder).toEqual(
        'en.sharedEstimatingUserInterfaceContent.itemDescription.placeholder'
      );
    });

    it('should have a maximum character limit', () => {
      fixture.detectChanges();

      const descriptionElement = descriptionElementQuery<HTMLTextAreaElement>(fixture);

      expect(descriptionElement.maxLength).toEqual(100);
    });

    it('should display as invalid when required validation has failed and the control is dirty', () => {
      fixture.componentInstance.isRequired = true;
      fixture.detectChanges();

      fixture.componentInstance.validate({ dirty: true, value: '' } as AbstractControl);
      fixture.detectChanges();
      const inputElement = descriptionElementQuery<HTMLTextAreaElement>(fixture);

      expect(inputElement.classList).toContain('invalid');
    });

    it('should NOT display as invalid when required validation has failed and the control is not dirty', () => {
      fixture.componentInstance.isRequired = true;
      fixture.detectChanges();

      fixture.componentInstance.validate({ dirty: false, value: '' } as AbstractControl);
      fixture.detectChanges();
      const descriptionElement = descriptionElementQuery<HTMLTextAreaElement>(fixture);

      expect(descriptionElement.classList).not.toContain('invalid');
    });
  });

  describe('Validation', () => {
    it('should register as supporting control validation', () => {
      const fixture = setupFixture();
      const validators = fixture.debugElement.injector.get(NG_VALIDATORS);

      expect(validators).toContain(fixture.componentInstance);
    });

    it('should pass required validation when the control is NOT dirty', () => {
      const fixture = setupFixture();
      fixture.detectChanges();

      const validationResult = fixture.componentInstance.validate({
        dirty: false,
        value: undefined,
      } as AbstractControl);
      expect(validationResult).toBeNull();
    });

    it('should pass required validation when the control is dirty and a description has been specified', () => {
      const fixture = setupFixture();
      fixture.componentInstance.description = 'item-description';
      fixture.detectChanges();

      const validationResult = fixture.componentInstance.validate({ dirty: true, value: 'item-description' } as any);
      expect(validationResult).toBeNull();
    });

    it('should fail required validation when required and no description has been specified', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isRequired = true;
      fixture.detectChanges();

      const validationResult = fixture.componentInstance.validate({ dirty: true, value: '' } as any);
      expect(validationResult).toEqual({ required: true });
    });

    it('should show required validation error message when validation has failed and the control is dirty', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isRequired = true;
      fixture.componentInstance.validate({ dirty: true, value: undefined } as AbstractControl);
      fixture.detectChanges();

      const errorElement = fixture.debugElement.query(By.css(`[data-test-error='required']`))
        .nativeElement as HTMLDivElement;

      expect(errorElement).not.toBeNull();
    });

    it('should NOT show required validation error when validation has passed', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isRequired = true;
      fixture.componentInstance.validate({ dirty: true, value: 'xyz' } as AbstractControl);
      fixture.detectChanges();

      const errorElement = fixture.debugElement.query(By.css(`[data-test-error='required']`));

      expect(errorElement).toBeNull();
    });
  });

  describe('Control Value Accessor', () => {
    it('should register as supporting control value accessor', () => {
      const fixture = setupFixture();
      const accessors = fixture.debugElement.injector.get(NG_VALUE_ACCESSOR);

      expect(accessors).toContain(fixture.componentInstance);
    });

    it('should write the incoming description value', () => {
      const fixture = setupFixture();
      fixture.componentInstance.writeValue('item-description');
      fixture.detectChanges();

      expect(fixture.componentInstance.description).toEqual('item-description');
    });

    it('should fire the onChange event when description text is input', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onDescriptionChange('item-description');

      expect(onChangeSpy).toHaveBeenCalledWith('item-description');
    });

    it('should fire the onTouch event when description input is focused', () => {
      const onTouchSpy = jasmine.createSpy('onTouch');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnTouched(onTouchSpy);
      fixture.detectChanges();

      fixture.componentInstance.onDescriptionFocused();

      expect(onTouchSpy).toHaveBeenCalled();
    });
  });

  it('ngAfterViewInit shoud be focus description textarea when isFocused is true and isMultiline is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(ItemDescriptionComponent);
    const component = fixture.componentInstance;
    component.isFocused = true;
    component.isEditable = true;
    component.isMultiLine = true;
    fixture.detectChanges();
    const descriptionTextAreaFocusSpy = spyOn(component.descriptionTextArea.nativeElement, 'focus');

    component.ngAfterViewInit();
    tick(1000);
    expect(descriptionTextAreaFocusSpy).toHaveBeenCalled();
  }));

  it('ngAfterViewInit shoud be focus description input when isFocused is true and isMultiline is false', fakeAsync(() => {
    const fixture = TestBed.createComponent(ItemDescriptionComponent);
    const component = fixture.componentInstance;
    component.isFocused = true;
    component.isEditable = true;
    component.isMultiLine = false;
    fixture.detectChanges();

    const descriptionInputFocusSpy = spyOn(component.descriptionInput.nativeElement, 'focus');

    component.ngAfterViewInit();
    tick(1000);
    expect(descriptionInputFocusSpy).toHaveBeenCalled();
  }));
});
