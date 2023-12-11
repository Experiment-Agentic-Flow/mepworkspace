import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ItemTypeComponent } from './item-type.component';
import { NG_VALUE_ACCESSOR } from '@angular/forms';

describe('ItemTypeComponent', () => {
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
      declarations: [ItemTypeComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  beforeEach(() => {});

  const setupFixture = () => {
    const fixture = TestBed.createComponent(ItemTypeComponent);
    fixture.detectChanges();
    return fixture;
  };

  it('should create', () => {
    const fixture = setupFixture();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display a translated field heading', () => {
    const fixture = setupFixture();
    const fieldLabel = fixture.debugElement.query(By.css(`[data-test-label='itemType']`))
      .nativeElement as HTMLLabelElement;

    expect(fieldLabel.textContent).toEqual('en.sharedEstimatingUserInterfaceContent.itemType.itemType');
  });

  it('should display the inputted item type', () => {
    const fixture = setupFixture();
    fixture.componentInstance.itemType = 'item-type';
    fixture.detectChanges();

    const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemType']`))
      .nativeElement as HTMLDivElement;

    expect(textElement.textContent).toEqual('item-type');
  });

  it('should display "--" when no item type exists', () => {
    const fixture = setupFixture();
    fixture.detectChanges();

    const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemType']`))
      .nativeElement as HTMLDivElement;

    expect(textElement.textContent).toEqual('--');
  });

  it('should display default placeholder text', () => {
    const fixture = setupFixture();
    const component = fixture.componentInstance;
    component.isEditable = true;
    fixture.detectChanges();

    const inputElement = fixture.debugElement.query(By.css(`[data-test-input='itemType']`))
      .nativeElement as HTMLTextAreaElement;

    expect(inputElement.placeholder).toEqual('en.sharedEstimatingUserInterfaceContent.itemType.placeholder');
  });

  it('should ONLY display the item type as a label when isEditable is false', () => {
    const fixture = setupFixture();
    fixture.componentInstance.itemType = 'itemType';
    const component = fixture.componentInstance;
    component.isEditable = false;
    fixture.detectChanges();

    let textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemType']`))
      .nativeElement as HTMLDivElement;
    expect(textElement.innerText).toEqual('itemType');

    textElement = fixture.debugElement.query(By.css(`[id='itemTypeInput']`))?.nativeElement;
    expect(textElement).not.toBeDefined();
  });

  describe('Control Value Accessor', () => {
    it('should register as supporting control value accessor', () => {
      const fixture = setupFixture();
      const accessors = fixture.debugElement.injector.get(NG_VALUE_ACCESSOR);

      expect(accessors).toContain(fixture.componentInstance);
    });

    it('should write the incoming item type value', () => {
      const fixture = setupFixture();
      fixture.componentInstance.writeValue('itemType');
      fixture.detectChanges();

      expect(fixture.componentInstance.itemType).toEqual('itemType');
    });

    it('should fire the onChange event when item type text is input', () => {
      const onChangeSpy = jasmine.createSpy('onChange');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnChange(onChangeSpy);
      fixture.detectChanges();
      
      fixture.componentInstance.onItemTypeChange('itemType');
      
      expect(onChangeSpy).toHaveBeenCalledWith('itemType');
    });

    it('should fire the onTouch event when item type input is focused', () => {
      const onTouchSpy = jasmine.createSpy('onTouch');
      const fixture = setupFixture();
      fixture.componentInstance.registerOnTouched(onTouchSpy);
      fixture.detectChanges();
      const componentInstance = fixture.componentInstance;
      componentInstance.isEditable = false;
      
      fixture.componentInstance.onItemTypeFocused();

      expect(onTouchSpy).toHaveBeenCalled();
    });
  });
});
