import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ItemManufacturerComponent } from './item-manufacturer.component';
import { NG_VALUE_ACCESSOR } from '@angular/forms';

describe('ItemManufacturerComponent', () => {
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
      declarations: [ItemManufacturerComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  beforeEach(() => {});

  const setupFixture = () => {
    const fixture = TestBed.createComponent(ItemManufacturerComponent);
    fixture.detectChanges();
    return fixture;
  };

  it('should create', () => {
    const fixture = setupFixture();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display a translated field heading', () => {
    const fixture = setupFixture();
    const fieldLabel = fixture.debugElement.query(By.css(`[data-test-label='itemManufacturer']`))
      .nativeElement as HTMLLabelElement;

    expect(fieldLabel.textContent).toEqual('en.sharedEstimatingUserInterfaceContent.itemManufacturer.itemManufacturer');
  });

  it('should display the inputted item manufacturer', () => {
    const fixture = setupFixture();
    fixture.componentInstance.itemManufacturer = 'itemManufacturer';
    fixture.detectChanges();

    const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemManufacturer']`))
      .nativeElement as HTMLDivElement;

    expect(textElement.textContent).toEqual('itemManufacturer');
  });

  it('should display "--" when no item manufacturer exists', () => {
    const fixture = setupFixture();
    fixture.detectChanges();

    const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemManufacturer']`))
      .nativeElement as HTMLDivElement;

    expect(textElement.textContent).toEqual('--');
  });

  it('should display default placeholder text', () => {
    const fixture = setupFixture();
    const component = fixture.componentInstance;
    component.isEditable = true;
    fixture.detectChanges();

    const inputElement = fixture.debugElement.query(By.css(`[data-test-input='itemManufacturer']`))
      .nativeElement as HTMLTextAreaElement;

    expect(inputElement.placeholder).toEqual('en.sharedEstimatingUserInterfaceContent.itemManufacturer.placeholder');
  });

  it('should ONLY display the manufacturer as a label when isEditable is false', () => {
    const fixture = setupFixture();
    fixture.componentInstance.itemManufacturer = 'itemManufacturer';
    const component = fixture.componentInstance;
    component.isEditable = false;
    fixture.detectChanges();

    let textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemManufacturer']`))
      .nativeElement as HTMLDivElement;
    expect(textElement.innerText).toEqual('itemManufacturer');

    textElement = fixture.debugElement.query(By.css(`[id='itemManufacturerInput']`))?.nativeElement;
    expect(textElement).not.toBeDefined();
  });

  describe('Control Value Accessor', () => {
    it('should register as supporting control value accessor', () => {
      const fixture = setupFixture();
      const accessors = fixture.debugElement.injector.get(NG_VALUE_ACCESSOR);

      expect(accessors).toContain(fixture.componentInstance);
    });

    it('should write the incoming manufacturer value', () => {
      const fixture = setupFixture();
      fixture.componentInstance.writeValue('itemManufacturer');
      fixture.detectChanges();

      expect(fixture.componentInstance.itemManufacturer).toEqual('itemManufacturer');
    });

    it('should fire the onChange event when manufacturer text is input', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();

      fixture.componentInstance.onItemManufacturerChange('itemManufacturer');

      expect(onChangeSpy).toHaveBeenCalledWith('itemManufacturer');
    });

    it('should fire the onTouch event when manufacturer input is focused', () => {
      const onTouchSpy = jasmine.createSpy('onTouch');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnTouched(onTouchSpy);
      fixture.detectChanges();
      const componentInstance = fixture.componentInstance;
      componentInstance.isEditable = false;
      
      fixture.componentInstance.onItemManufacturerFocused();
      
      expect(onTouchSpy).toHaveBeenCalled();
    });
  });
});
