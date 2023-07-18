import { Component, Input } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder, FormsModule, NG_VALIDATORS, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { ItemSizeComponent } from './item-size.component';

@Component({ selector: 'ng-option', template: '' })
class NgOptionStubComponent {
  @Input() value;
}

describe('ItemSizeComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
      declarations: [ItemSizeComponent, MockComponent(NgSelectComponent), NgOptionStubComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  beforeEach(() => {});

  const setupFixture = () => {
    const fixture = TestBed.createComponent(ItemSizeComponent);
    fixture.componentInstance.onChange = () => {};
    fixture.componentInstance.onTouched = () => {};
    fixture.detectChanges();
    return fixture;
  };

  it('should create', () => {
    const fixture = setupFixture();
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('Size Heading', () => {
    it('should display a required asterisk when multiple sizes exist', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.componentInstance.availableSizes = ['size-a', 'size-b'];
      fixture.detectChanges();

      const fieldHeading = fixture.debugElement.query(By.css(`[data-test-label='itemSize']`))
        .nativeElement as HTMLLabelElement;

      expect(fieldHeading.classList).toContain('theme-input-required-asterisk');
    });

    it('should NOT display a required asterisk when there is only a single size', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.componentInstance.availableSizes = ['size-a'];
      fixture.detectChanges();

      const fieldHeading = fixture.debugElement.query(By.css(`[data-test-label='itemSize']`))
        .nativeElement as HTMLLabelElement;

      expect(fieldHeading.classList).not.toContain('theme-input-required-asterisk');
    });

    it('should NOT display a required asterisk when no size exists', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.detectChanges();

      const fieldHeading = fixture.debugElement.query(By.css(`[data-test-label='itemSize']`))
        .nativeElement as HTMLLabelElement;

      expect(fieldHeading.classList).not.toContain('theme-input-required-asterisk');
    });

    it('should display a translated field heading for size', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.detectChanges();

      const fieldHeading = fixture.debugElement.query(By.css(`[data-test-label='itemSize']`))
        .nativeElement as HTMLLabelElement;

      expect(fieldHeading.textContent).toEqual('en.sharedEstimatingUserInterfaceContent.itemSize.size');
    });
  });

  describe('Size Info Text', () => {
    it('should display when only a single size element exists', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.componentInstance.availableSizes = ['size-a'];
      fixture.componentInstance.selectedSize = 'size-a';
      fixture.detectChanges();

      const textElement = fixture.debugElement.query(By.css(`[data-test-readonly-info-text='itemSize']`))
        .nativeElement as HTMLDivElement;

      expect(textElement.textContent.trim()).toEqual('size-a');
    });

    it('should NOT display when multiple size elements exists', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.componentInstance.availableSizes = ['size-a', 'size-b'];
      fixture.detectChanges();

      const textElement = fixture.debugElement.query(By.css(`[data-test-readonly-info-text='itemSize']`));

      expect(textElement).toBeNull();
    });

    it('should display "--" when no size exist', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.componentInstance.availableSizes = [];
      fixture.detectChanges();

      const textElement = fixture.debugElement.query(By.css(`[data-test-readonly-info-text='itemSize']`))
        .nativeElement as HTMLDivElement;

      expect(textElement.textContent.trim()).toEqual('--');
    });
  });

  describe('Size Selection', () => {
    it('should display when multiple sizes exists', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.componentInstance.availableSizes = ['size-a', 'size-b'];
      fixture.detectChanges();

      const selectBox = fixture.debugElement.query(By.css(`[data-test-select='itemSize']`));
      expect(selectBox).not.toBeNull();
    });

    it('should NOT display when only a single size exists', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.componentInstance.availableSizes = ['size-a'];
      fixture.detectChanges();

      const selectBox = fixture.debugElement.query(By.css(`[data-test-select='itemSize']`));
      expect(selectBox).toBeNull();
    });

    it('should display all of the available sizes', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.componentInstance.availableSizes = ['size-a', 'size-b'];
      fixture.detectChanges();

      const sizeOptions = fixture.debugElement
        .queryAll(By.css(`[data-test-select='itemSize'] [data-test-option]`))
        .map((de) => (de.nativeElement as HTMLElement).getAttribute('data-test-option'));

      expect(sizeOptions).toEqual(['size-a', 'size-b']);
    });

    it('should display placeholder text', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.componentInstance.availableSizes = ['size-a', 'size-b'];
      fixture.detectChanges();

      const selectPlaceholder = fixture.debugElement
        .query(By.css(`[data-test-select='itemSize']`))
        .injector.get(NgSelectComponent);

      expect(selectPlaceholder.placeholder).toEqual('en.sharedEstimatingUserInterfaceContent.itemSize.placeHolder');
    });

    it('should fire the onChange event when the selected size is set', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.selectedSize = 'size-a';
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onSizeSelectionChanged('size-b');

      expect(onChangeSpy).toHaveBeenCalledWith('size-b');
    });
  });

  describe('Size Dimensions', () => {
    it('should display sizeOne, sizeTwo and sizeThree inputs when isEditable is true', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = true;
      fixture.detectChanges();

      const sizeOneInput = fixture.debugElement.query(By.css(`[data-test-input-sizes='sizeOne']`));
      const sizeTwoInput = fixture.debugElement.query(By.css(`[data-test-input-sizes='sizeTwo']`));
      const sizeThreeInput = fixture.debugElement.query(By.css(`[data-test-input-sizes='sizeThree']`));

      expect(sizeOneInput).not.toBeNull();
      expect(sizeTwoInput).not.toBeNull();
      expect(sizeThreeInput).not.toBeNull();
    });

    it('should NOT display sizeOne, sizeTwo and sizeThree inputs when isEditable is false', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.detectChanges();

      const sizeOneInput = fixture.debugElement.query(By.css(`[data-test-input-sizes='sizeOne']`));
      const sizeTwoInput = fixture.debugElement.query(By.css(`[data-test-input-sizes='sizeTwo']`));
      const sizeThreeInput = fixture.debugElement.query(By.css(`[data-test-input-sizes='sizeThree']`));

      expect(sizeOneInput).toBeNull();
      expect(sizeTwoInput).toBeNull();
      expect(sizeThreeInput).toBeNull();
    });

    it('should display placeholder text for sizeOne, sizeTwo and sizeThree inputs', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = true;
      fixture.detectChanges();

      const sizeOnePlaceholder = fixture.debugElement.query(By.css(`[data-test-input-sizes='sizeOne']`))
        .nativeElement as HTMLTextAreaElement;
      const sizeTwoPlaceholder = fixture.debugElement.query(By.css(`[data-test-input-sizes='sizeTwo']`))
        .nativeElement as HTMLTextAreaElement;
      const sizeThreePlaceholder = fixture.debugElement.query(By.css(`[data-test-input-sizes='sizeThree']`))
        .nativeElement as HTMLTextAreaElement;

      expect(sizeOnePlaceholder.placeholder).toEqual(
        'en.sharedEstimatingUserInterfaceContent.itemSize.sizePlaceholder'
      );
      expect(sizeTwoPlaceholder.placeholder).toEqual(
        'en.sharedEstimatingUserInterfaceContent.itemSize.sizePlaceholder'
      );
      expect(sizeThreePlaceholder.placeholder).toEqual(
        'en.sharedEstimatingUserInterfaceContent.itemSize.sizePlaceholder'
      );
    });

    it('should fire the onChange event when sizeOne is added', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = true;
      fixture.componentInstance.sizeDimensions = [];
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onSizeOneChange('size-1');

      expect(onChangeSpy).toHaveBeenCalledWith(['size-1']);
      expect(fixture.componentInstance.sizeDimensions[0]).toEqual('size-1');
    });

    it('should fire the onChange event when sizeOne is changed', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = true;
      fixture.componentInstance.sizeDimensions = ['size-a'];
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onSizeOneChange('size-b');

      expect(onChangeSpy).toHaveBeenCalledWith(['size-b']);
      expect(fixture.componentInstance.sizeDimensions[0]).toEqual('size-b');
    });

    it('should fire the onChange event when sizeTwo is added', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = true;
      fixture.componentInstance.sizeDimensions = ['size-1'];
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onSizeTwoChange('size-2');

      expect(onChangeSpy).toHaveBeenCalledWith(['size-1', 'size-2']);
      expect(fixture.componentInstance.sizeDimensions[1]).toEqual('size-2');
    });

    it('should fire the onChange event when sizeTwo is changed', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = true;
      fixture.componentInstance.sizeDimensions = ['size-1', 'size-2'];
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onSizeTwoChange('size-changed');

      expect(onChangeSpy).toHaveBeenCalledWith(['size-1', 'size-changed']);
      expect(fixture.componentInstance.sizeDimensions[1]).toEqual('size-changed');
    });

    it('should fire the onChange event when sizeThree is added', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = true;
      fixture.componentInstance.sizeDimensions = ['size-1', 'size-2'];
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onSizeThreeChange('size-3');

      expect(onChangeSpy).toHaveBeenCalledWith(['size-1', 'size-2', 'size-3']);
      expect(fixture.componentInstance.sizeDimensions[2]).toEqual('size-3');
    });

    it('should fire the onChange event when sizeThree is changed', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = true;
      fixture.componentInstance.sizeDimensions = ['size-1', 'size-2', 'size-3'];
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onSizeThreeChange('size-changed');

      expect(onChangeSpy).toHaveBeenCalledWith(['size-1', 'size-2', 'size-changed']);
      expect(fixture.componentInstance.sizeDimensions[2]).toEqual('size-changed');
    });

    it('should fire the onChange event when clear button for sizeOne is clicked', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = true;
      fixture.componentInstance.sizeDimensions = ['size-1'];
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onClearButtonSizeOneClicked();

      expect(onChangeSpy).toHaveBeenCalledWith(['']);
      expect(fixture.componentInstance.sizeDimensions[0]).toEqual('');
    });

    it('should fire the onChange event when clear button for sizeTwo is clicked', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = true;
      fixture.componentInstance.sizeDimensions = ['size-1', 'size-2'];
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onClearButtonSizeTwoClicked();

      expect(onChangeSpy).toHaveBeenCalledWith(['size-1', '']);
      expect(fixture.componentInstance.sizeDimensions[1]).toEqual('');
    });

    it('should fire the onChange event when clear button for sizeThree is clicked', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = true;
      fixture.componentInstance.sizeDimensions = ['size-1', 'size-2', 'size-3'];
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onClearButtonSizeThreeClicked();

      expect(onChangeSpy).toHaveBeenCalledWith(['size-1', 'size-2', '']);
      expect(fixture.componentInstance.sizeDimensions[2]).toEqual('');
    });
  });

  describe('Control Value Accessor', () => {
    it('should register as supporting control value accessor', () => {
      const fixture = setupFixture();
      fixture.detectChanges();

      const accessors = fixture.debugElement.injector.get(NG_VALUE_ACCESSOR);

      expect(accessors).toContain(fixture.componentInstance);
    });

    it('should write incoming size value to the selectedSize if incoming value is not an array of sizes', () => {
      const fixture = setupFixture();
      fixture.componentInstance.writeValue('size-a');
      fixture.detectChanges();

      expect(fixture.componentInstance.selectedSize).toEqual('size-a');
      expect(fixture.componentInstance.sizeDimensions).toEqual([]);
    });

    it('should write incoming size value to the sizeDimensions if incoming value is an array of sizes', () => {
      const fixture = setupFixture();
      fixture.componentInstance.writeValue(['size-a']);
      fixture.detectChanges();

      expect(fixture.componentInstance.sizeDimensions).toEqual(['size-a']);
      expect(fixture.componentInstance.selectedSize).toEqual(null);
    });

    it('should fire the onTouch event when size selection is focused', () => {
      const onTouchSpy = jasmine.createSpy('onTouch');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnTouched(onTouchSpy);
      fixture.detectChanges();

      fixture.componentInstance.onSizeSelectionFocused();

      expect(onTouchSpy).toHaveBeenCalled();
    });

    it('should fire the onTouch event when sizeOne is focused', () => {
      const onTouchSpy = jasmine.createSpy('onTouch');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnTouched(onTouchSpy);
      fixture.detectChanges();

      fixture.componentInstance.onSizeOneFocused();

      expect(onTouchSpy).toHaveBeenCalled();
    });

    it('should fire the onTouch event when sizeTwo is focused', () => {
      const onTouchSpy = jasmine.createSpy('onTouch');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnTouched(onTouchSpy);
      fixture.detectChanges();

      fixture.componentInstance.onSizeTwoFocused();

      expect(onTouchSpy).toHaveBeenCalled();
    });

    it('should fire the onTouch event when sizeThree is focused', () => {
      const onTouchSpy = jasmine.createSpy('onTouch');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnTouched(onTouchSpy);
      fixture.detectChanges();

      fixture.componentInstance.onSizeThreeFocused();

      expect(onTouchSpy).toHaveBeenCalled();
    });
  });

  describe('Validation', () => {
    it('should register as supporting control validation', () => {
      const fixture = setupFixture();
      fixture.detectChanges();

      const validators = fixture.debugElement.injector.get(NG_VALIDATORS);

      expect(validators).toContain(fixture.componentInstance);
    });

    it('should pass required validation when no sizes exists and isRequired is false', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isRequired = false;
      fixture.detectChanges();

      const validationResult = fixture.componentInstance.validate();
      expect(validationResult).toBeNull();
    });

    it('should pass required validation when only a single size exists and isRequired is false', () => {
      const fixture = setupFixture();
      fixture.componentInstance.availableSizes = ['size-a'];
      fixture.componentInstance.isRequired = false;
      fixture.detectChanges();

      const validationResult = fixture.componentInstance.validate();
      expect(validationResult).toBeNull();
    });

    it('should pass required validation when isRequired is true and a size has been selected', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isRequired = true;
      fixture.detectChanges();

      fixture.componentInstance.onSizeSelectionChanged('size-a');

      const validationResult = fixture.componentInstance.validate();
      expect(validationResult).toBeNull();
    });

    it('should fail required validation when isRequired is true and no size has been selected', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isRequired = true;
      fixture.detectChanges();

      const validationResult = fixture.componentInstance.validate();
      expect(validationResult).toEqual({ required: true });
    });

    it('should fail sizeFormatError validation when sizeTwo or sizeThree have inputted values but sizeOne not', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizeDimensions = ['', 'size-a', 'size-b'];
      fixture.detectChanges();

      const validationResult = fixture.componentInstance.validate();
      expect(validationResult).toEqual({ sizeFormatError: true });
    });

    it('should fail sizeFormatError validation when sizeThree is inputted values but sizeTwo not', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizeDimensions = ['size-a', '', 'size-b'];
      fixture.detectChanges();

      const validationResult = fixture.componentInstance.validate();
      expect(validationResult).toEqual({ sizeFormatError: true });
    });
  });

  describe('Not editable size control', () => {
    it('should display the size value', () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.componentInstance.selectedSize = '1x2x5';
      fixture.detectChanges();

      const textElement = fixture.debugElement.query(By.css(`[data-test-readonly-info-text='itemSize']`))
        .nativeElement as HTMLDivElement;

      expect(textElement.textContent.trim()).toEqual('1x2x5');
    });

    it(`should display '--' when no size is provided`, () => {
      const fixture = setupFixture();
      fixture.componentInstance.isEditable = false;
      fixture.detectChanges();

      const textElement = fixture.debugElement.query(By.css(`[data-test-readonly-info-text='itemSize']`))
        .nativeElement as HTMLDivElement;

      expect(textElement.textContent.trim()).toEqual('--');
    });

    describe('size dimensions validation ', () => {
      it('setSizeFieldsDisabled should disable sizeTwo and sizeThree controls if sizeOne has no value', () => {
        const fixture = setupFixture();
        const component = fixture.componentInstance;

        component.sizeForm = new FormBuilder().group({
          sizeOne: '',
          sizeTwo: '',
          sizeThree: '',
        });

        component.setSizeFieldsDisabled();

        expect(component.sizeForm.controls['sizeTwo'].disabled).toBeTruthy();
        expect(component.sizeForm.controls['sizeThree'].disabled).toBeTruthy();
      });

      it('setSizeFieldsDisabled should disable sizeThree control if sizeTwo has no value', () => {
        const fixture = setupFixture();
        const component = fixture.componentInstance;

        component.sizeForm = new FormBuilder().group({
          sizeOne: 'test',
          sizeTwo: '',
          sizeThree: '',
        });

        component.setSizeFieldsDisabled();

        expect(component.sizeForm.controls['sizeTwo'].disabled).toBeFalsy();
        expect(component.sizeForm.controls['sizeThree'].disabled).toBeTruthy();
      });

      it('setSizeFieldsDisabled should enable sizeTwo control if sizeOne has a value', () => {
        const fixture = setupFixture();
        const component = fixture.componentInstance;

        component.sizeForm = new FormBuilder().group({
          sizeOne: 'test',
          sizeTwo: '',
          sizeThree: '',
        });

        component.sizeForm.controls['sizeTwo'].disable();
        component.sizeForm.controls['sizeThree'].disable();

        component.setSizeFieldsDisabled();

        expect(component.sizeForm.controls['sizeTwo'].disabled).toBeFalsy();
        expect(component.sizeForm.controls['sizeThree'].disabled).toBeTruthy();
      });

      it('setSizeFieldsDisabled should enable sizeTwo and sizeThree control if sizeOne and sizeTwo have values', () => {
        const fixture = setupFixture();
        const component = fixture.componentInstance;

        component.sizeForm = new FormBuilder().group({
          sizeOne: 'test',
          sizeTwo: 'test also',
          sizeThree: '',
        });

        component.sizeForm.controls['sizeTwo'].disable();
        component.sizeForm.controls['sizeThree'].disable();

        component.setSizeFieldsDisabled();

        expect(component.sizeForm.controls['sizeTwo'].disabled).toBeFalsy();
        expect(component.sizeForm.controls['sizeThree'].disabled).toBeFalsy();
      });

      it('setSizeFieldsDisabled should disable sizeTwo control if sizeOne is undefined', () => {
        const fixture = setupFixture();
        const component = fixture.componentInstance;

        component.sizeForm = new FormBuilder().group({
          sizeTwo: '',
          sizeThree: '',
        });

        component.sizeForm.controls['sizeTwo'].disable();
        component.sizeForm.controls['sizeThree'].disable();

        component.setSizeFieldsDisabled();

        expect(component.sizeForm.controls['sizeTwo'].disabled).toBeTruthy();
        expect(component.sizeForm.controls['sizeThree'].disabled).toBeTruthy();
      });

      it('setSizeFieldsDisabled should do nothing if sizeOne and sizeTwo are undefined', () => {
        const fixture = setupFixture();
        const component = fixture.componentInstance;

        component.sizeForm = new FormBuilder().group({
          sizeThree: '',
        });

        component.sizeForm.controls['sizeThree'].disable();

        component.setSizeFieldsDisabled();

        expect(component.sizeForm.controls['sizeThree'].disabled).toBeTruthy();
      });

      it('setSizeFieldsDisabled should disable sizeThree control if sizeTwo is undefined', () => {
        const fixture = setupFixture();
        const component = fixture.componentInstance;

        component.sizeForm = new FormBuilder().group({
          sizeOne: 'test',
          sizeThree: '',
        });

        component.sizeForm.controls['sizeThree'].disable();

        component.setSizeFieldsDisabled();

        expect(component.sizeForm.controls['sizeOne'].disabled).toBeFalsy();
        expect(component.sizeForm.controls['sizeThree'].disabled).toBeTruthy();
      });

      //This should never happen, but adding a test for the sake of code coverage
      it('setSizeFieldsDisabled should disable sizeThree control if sizeOne is undefined and sizeTwo has a value', () => {
        const fixture = setupFixture();
        const component = fixture.componentInstance;

        component.sizeForm = new FormBuilder().group({
          sizeTwo: 'test',
          sizeThree: '',
        });

        component.sizeForm.controls['sizeThree'].disable();

        component.setSizeFieldsDisabled();

        expect(component.sizeForm.controls['sizeTwo'].disabled).toBeTruthy();
        expect(component.sizeForm.controls['sizeThree'].disabled).toBeTruthy();
      });

      it('setSizeFieldsDisabled should do nothing if sizeThree is undefined and sizeOne has a value and sizeTwo does not', () => {
        const fixture = setupFixture();
        const component = fixture.componentInstance;

        component.sizeForm = new FormBuilder().group({
          sizeOne: 'test',
          sizeTwo: '',
        });

        component.sizeForm.controls['sizeTwo'].disable();

        component.setSizeFieldsDisabled();

        expect(component.sizeForm.controls['sizeOne'].disabled).toBeFalsy();
        expect(component.sizeForm.controls['sizeTwo'].disabled).toBeFalsy();
      });

      it('setSizeFieldsDisabled should do nothing if sizeThree is undefined and sizeOne and sizeTwo have values', () => {
        const fixture = setupFixture();
        const component = fixture.componentInstance;

        component.sizeForm = new FormBuilder().group({
          sizeOne: 'test',
          sizeTwo: 'test also',
        });

        component.sizeForm.controls['sizeTwo'].disable();

        component.setSizeFieldsDisabled();

        expect(component.sizeForm.controls['sizeOne'].disabled).toBeFalsy();
        expect(component.sizeForm.controls['sizeTwo'].disabled).toBeFalsy();
      });
    });
  });

  describe('ngOnChanges', () => {
    it('should trigger on change when isRequired values are different', () => {
      //Setup initial component configuration
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      const mockSelection = 'Mock Selected Size';
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.componentInstance.isRequired = false;
      fixture.componentInstance.selectedSize = mockSelection;
      fixture.componentInstance.ngOnChanges({ isRequired: { previousValue: false, currentValue: false, firstChange: false, isFirstChange: () => false } });
      fixture.detectChanges();

      //Changes for isRequired happen
      fixture.componentInstance.isRequired = true;
      fixture.componentInstance.ngOnChanges({ isRequired: { previousValue: false, currentValue: true, firstChange: false, isFirstChange: () => false } });
      fixture.detectChanges();

      //Check if changes have been called
      expect(onChangeSpy).toHaveBeenCalledWith(mockSelection);
    });

    it('should NOT trigger on change when isRequired values are different', () => {
      //Setup initial component configuration
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.componentInstance.isRequired = false;
      fixture.componentInstance.ngOnChanges({ isRequired: { previousValue: false, currentValue: false, firstChange: false, isFirstChange: () => false } });
      fixture.detectChanges();

      //Changes for isRequired happen
      fixture.componentInstance.isRequired = false;
      fixture.componentInstance.ngOnChanges({ isRequired: { previousValue: false, currentValue: false, firstChange: false, isFirstChange: () => false } });
      fixture.detectChanges();

      //Check if changes have been called
      expect(onChangeSpy).not.toHaveBeenCalled();
    });

    it('should NOT trigger on change when a size has never been selected', () => {
      //Setup initial component configuration
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.componentInstance.isRequired = false;
      fixture.componentInstance.ngOnChanges({ isRequired: { previousValue: false, currentValue: false, firstChange: false, isFirstChange: () => false } });
      fixture.detectChanges();

      //Changes for isRequired happen
      fixture.componentInstance.isRequired = false;
      fixture.componentInstance.ngOnChanges({ isRequired: { previousValue: false, currentValue: false, firstChange: false, isFirstChange: () => false } });
      fixture.detectChanges();

      //Check if changes have been called
      expect(onChangeSpy).not.toHaveBeenCalled();
    });
  });
});
