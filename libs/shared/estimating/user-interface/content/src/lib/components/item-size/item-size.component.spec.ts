import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ItemSizeComponent } from './item-size.component';
import { MockComponent } from 'ng-mocks';
import { NgSelectComponent } from '@ng-select/ng-select';
import { Component, Input } from '@angular/core';
import { FormsModule, NG_VALIDATORS, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';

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
      fixture.componentInstance.sizes = ['size-a', 'size-b'];
      fixture.detectChanges();

      const fieldHeading = fixture.debugElement.query(By.css(`[data-test-label='itemSize']`))
        .nativeElement as HTMLLabelElement;

      expect(fieldHeading.classList).toContain('theme-input-required-asterisk');
    });

    it('should NOT display a required asterisk when there is only a single size', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizes = ['size-a'];
      fixture.detectChanges();

      const fieldHeading = fixture.debugElement.query(By.css(`[data-test-label='itemSize']`))
        .nativeElement as HTMLLabelElement;

      expect(fieldHeading.classList).not.toContain('theme-input-required-asterisk');
    });

    it('should NOT display a required asterisk when no size exists', () => {
      const fixture = setupFixture();
      const fieldHeading = fixture.debugElement.query(By.css(`[data-test-label='itemSize']`))
        .nativeElement as HTMLLabelElement;

      expect(fieldHeading.classList).not.toContain('theme-input-required-asterisk');
    });

    it('should display a translated field heading for size', () => {
      const fixture = setupFixture();
      const fieldHeading = fixture.debugElement.query(By.css(`[data-test-label='itemSize']`))
        .nativeElement as HTMLLabelElement;

      expect(fieldHeading.textContent).toEqual('en.sharedEstimatingUserInterfaceContent.itemSize.size');
    });
  });

  describe('Size Info Text', () => {
    it('should display when only a single size element exists', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizes = ['size-a'];
      fixture.detectChanges();

      const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemSize']`))
        .nativeElement as HTMLDivElement;

      expect(textElement.textContent).toEqual('size-a');
    });

    it('should NOT display when multiple size elements exists', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizes = ['size-a', 'size-b'];
      fixture.detectChanges();

      const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemSize']`));

      expect(textElement).toBeNull();
    });

    it('should display "--" when no size exist', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizes = [];
      fixture.detectChanges();

      const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemSize']`))
        .nativeElement as HTMLDivElement;

      expect(textElement.textContent).toEqual('--');
    });
  });

  describe('Size Selection', () => {
    it('should display when multiple sizes exists', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizes = ['size-a', 'size-b'];
      fixture.detectChanges();

      const selectBox = fixture.debugElement.query(By.css(`[data-test-select='itemSize']`));
      expect(selectBox).not.toBeNull();
    });

    it('should NOT display when only a single size exists', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizes = ['size-a'];
      fixture.detectChanges();

      const selectBox = fixture.debugElement.query(By.css(`[data-test-select='itemSize']`));
      expect(selectBox).toBeNull();
    });

    it('should display all of the available sizes', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizes = ['size-a', 'size-b'];
      fixture.detectChanges();

      const sizeOptions = fixture.debugElement
        .queryAll(By.css(`[data-test-select='itemSize'] [data-test-option]`))
        .map((de) => (de.nativeElement as HTMLElement).getAttribute('data-test-option'));

      expect(sizeOptions).toEqual(['size-a', 'size-b']);
    });

    it('should display placeholder text', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizes = ['size-a', 'size-b'];
      fixture.detectChanges();

      const selectPlaceholder = fixture.debugElement
        .query(By.css(`[data-test-select='itemSize']`))
        .injector.get(NgSelectComponent);

      expect(selectPlaceholder.placeholder).toEqual('en.sharedEstimatingUserInterfaceContent.itemSize.placeHolder');
    });

    it('should clear the currently selected size when the available sizes change via the sizes input', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizes = ['size-a', 'size-b'];
      fixture.detectChanges();
      fixture.componentInstance.onSizeSelectionChanged('size-a');

      fixture.componentInstance.ngOnChanges({ sizes: {} } as any);

      expect(fixture.componentInstance.selectedSize).toBeUndefined();
    });

    it('should NOT clear the currently selected size when an input other than the sizes changes', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizes = ['size-a', 'size-b'];
      fixture.detectChanges();
      fixture.componentInstance.onSizeSelectionChanged('size-a');

      fixture.componentInstance.ngOnChanges({ other: {} } as any);

      expect(fixture.componentInstance.selectedSize).toEqual('size-a');
    });
  });

  describe('Control Value Accessor', () => {
    it('should register as supporting control value accessor', () => {
      const fixture = setupFixture();
      const accessors = fixture.debugElement.injector.get(NG_VALUE_ACCESSOR);

      expect(accessors).toContain(fixture.componentInstance);
    });

    it('should write incomming size value to the selectedSize', () => {
      const fixture = setupFixture();
      fixture.componentInstance.writeValue('size-a');
      fixture.detectChanges();

      expect(fixture.componentInstance.selectedSize).toEqual('size-a');
    });

    it('should fire the onChange event when size selection occurs with the size that was selected', () => {
      const selectedSize = 'size-a';
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onSizeSelectionChanged(selectedSize);

      expect(onChangeSpy).toHaveBeenCalledWith(selectedSize);
    });

    it('should fire the onChange event when the selected size is cleared', () => {
      const selectedSize = 'size-a';
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.ngOnChanges({ sizes: [] } as any);

      expect(onChangeSpy).toHaveBeenCalledWith(undefined);
    });

    it('should fire the onTouch event when size selection is focused', () => {
      const onTouchSpy = jasmine.createSpy('onTouch');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnTouched(onTouchSpy);
      fixture.detectChanges();

      fixture.componentInstance.onSizeSelectionFocused();

      expect(onTouchSpy).toHaveBeenCalled();
    });
  });

  describe('Validation', () => {
    it('should register as supporting control validation', () => {
      const fixture = setupFixture();
      const validators = fixture.debugElement.injector.get(NG_VALIDATORS);

      expect(validators).toContain(fixture.componentInstance);
    });

    it('should pass required validation when no sizes exists', () => {
      const fixture = setupFixture();
      fixture.detectChanges();

      const validationResult = fixture.componentInstance.validate(null);
      expect(validationResult).toBeNull();
    });

    it('should pass required validation when only a single size exists', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizes = ['size-a'];
      fixture.detectChanges();

      const validationResult = fixture.componentInstance.validate(null);
      expect(validationResult).toBeNull();
    });

    it('should pass required validation when multiple sizes exist and a size has been selected', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizes = ['size-a', 'size-b'];
      fixture.detectChanges();

      fixture.componentInstance.onSizeSelectionChanged('size-a');

      const validationResult = fixture.componentInstance.validate(null);
      expect(validationResult).toBeNull();
    });

    it('should fail required validation when multiple sizes exist and no size has been selected', () => {
      const fixture = setupFixture();
      fixture.componentInstance.sizes = ['size-a', 'size-b'];
      fixture.detectChanges();

      const validationResult = fixture.componentInstance.validate(null);
      expect(validationResult).toEqual({ required: true });
    });
  });
});
