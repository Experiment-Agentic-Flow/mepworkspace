import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ItemCatalogNumberComponent } from './item-catalog-number.component';
import { NG_VALUE_ACCESSOR } from '@angular/forms';

describe('ItemCatalogNumberComponent', () => {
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
      ],
      declarations: [ItemCatalogNumberComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  beforeEach(() => {});

  const setupFixture = () => {
    const fixture = TestBed.createComponent(ItemCatalogNumberComponent);
    fixture.detectChanges();
    return fixture;
  };

  it('should create', () => {
    const fixture = setupFixture();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display a translated field heading', () => {
    const fixture = setupFixture();
    const fieldLabel = fixture.debugElement.query(By.css(`[data-test-label='itemCatalogNumber']`))
      .nativeElement as HTMLLabelElement;

    expect(fieldLabel.textContent).toEqual('en.sharedEstimatingUserInterfaceContent.itemCatalogNumber.catalogNumber');
  });

  it('should display the inputted catalog number', () => {
    const fixture = setupFixture();
    fixture.componentInstance.catalogNumber = 'item-catalog-number';
    fixture.detectChanges();

    const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemCatalogNumber']`))
      .nativeElement as HTMLDivElement;

    expect(textElement.textContent).toEqual('item-catalog-number');
  });

  it('should display "--" when no catalog number exists', () => {
    const fixture = setupFixture();
    fixture.detectChanges();

    const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemCatalogNumber']`))
      .nativeElement as HTMLDivElement;

    expect(textElement.textContent).toEqual('--');
  });

  it('should display default placeholder text', () => {
    const fixture = setupFixture();
    const component = fixture.componentInstance;
    component.isEditable = true;
    fixture.detectChanges();

    const inputElement = fixture.debugElement.query(By.css(`[data-test-input='itemCatalogNumber']`))
      .nativeElement as HTMLTextAreaElement;

    expect(inputElement.placeholder).toEqual('en.sharedEstimatingUserInterfaceContent.itemCatalogNumber.placeholder');
  });

  it('should ONLY display the catalog number as a label when isEditable is false', () => {
    const fixture = setupFixture();
    fixture.componentInstance.catalogNumber = 'catalogNumber';
    const component = fixture.componentInstance;
    component.isEditable = false;
    fixture.detectChanges();

    let textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemCatalogNumber']`))
      .nativeElement as HTMLDivElement;
    expect(textElement.innerText).toEqual('catalogNumber');

    textElement = fixture.debugElement.query(By.css(`[id='itemCatalogNumberInput']`))?.nativeElement;
    expect(textElement).not.toBeDefined();
  });

  describe('Control Value Accessor', () => {
    it('should register as supporting control value accessor', () => {
      const fixture = setupFixture();
      const accessors = fixture.debugElement.injector.get(NG_VALUE_ACCESSOR);

      expect(accessors).toContain(fixture.componentInstance);
    });

    it('should write the incoming catalog number value', () => {
      const fixture = setupFixture();
      fixture.componentInstance.writeValue('catalog-number');
      fixture.detectChanges();

      expect(fixture.componentInstance.catalogNumber).toEqual('catalog-number');
    });

    it('should fire the onChange event when catalog number text is input', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onCatalogNumberChange('catalog-number');

      expect(onChangeSpy).toHaveBeenCalledWith('catalog-number');
    });

    it('should fire the onTouch event when catalog number input is focused', () => {
      const onTouchSpy = jasmine.createSpy('onTouch');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnTouched(onTouchSpy);
      fixture.detectChanges();

      fixture.componentInstance.onCatalogNumberFocused();

      expect(onTouchSpy).toHaveBeenCalled();
    });
  });
});
