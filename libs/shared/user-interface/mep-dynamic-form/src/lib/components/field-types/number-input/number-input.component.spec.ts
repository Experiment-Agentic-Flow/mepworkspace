import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CustomNumberInputFieldTypeComponent } from './number-input.component';
import { DxNumberBoxComponent, DxNumberBoxModule } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';

describe('CustomNumberInputFieldTypeComponent', () => {
  let component: CustomNumberInputFieldTypeComponent;
  let fixture: ComponentFixture<CustomNumberInputFieldTypeComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CustomNumberInputFieldTypeComponent, MockComponent(DxNumberBoxComponent)],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomNumberInputFieldTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('get inputType', () => {
    it('should return the input type provided in the additional properties in the base class', () => {
      jest.spyOn(component, 'props', 'get').mockReturnValue({
        type: 'test',
      });
      expect(component.inputType).toEqual('test');
    });

    it('should return "text" of the input type provided in the additional properties hasnt been set', () => {
      jest.spyOn(component, 'props', 'get').mockReturnValue({});
      expect(component.inputType).toEqual('text');
    });
  });

  describe('ngOnInit', () => {
    it('should set the default value and number format from the form config', () => {
      jest.spyOn(component, 'props', 'get').mockReturnValue({
        defaultValue: 25,
        numberFormat: '##test##',
      });

      component.ngOnInit();

      expect(component.defaultValue).toEqual(25);
      expect(component.numberFormat).toEqual('##test##');
    });
  });

  describe('onInput', () => {
    [
      { originalNumberAsString: '567', expectedResult: '567', locale: 'en' },
      { originalNumberAsString: '567', expectedResult: '567', locale: 'fr' },
      { originalNumberAsString: '12345678', expectedResult: '12345', locale: 'en' },
      { originalNumberAsString: '12345', expectedResult: '12345', locale: 'fr' },
      { originalNumberAsString: '1234567.89', expectedResult: '12345.89', locale: 'en' },
      { originalNumberAsString: '1234567,89', expectedResult: '12345,89', locale: 'fr' },
      { originalNumberAsString: '1,234,567.89', expectedResult: '12,345.89', locale: 'en' },
      {
        originalNumberAsString: new Intl.NumberFormat('fr-fr').format(1234567.89),
        expectedResult: new Intl.NumberFormat('fr-fr').format(12345.89),
        locale: 'fr-fr',
      },
      {
        originalNumberAsString: new Intl.NumberFormat('fr-ch').format(1234567.89),
        expectedResult: new Intl.NumberFormat('fr-ch').format(12345.89),
        locale: 'fr-ch',
      },
    ].forEach((testCase) => {
      it(`should remove any extra digits from the front of the number if the value is more digits than the max length provided in the form config
        should allow for different locales
        and ignore locale formating if not set on the controls formatting`, () => {
        jest.spyOn(navigator, 'language', 'get').mockReturnValue(testCase.locale);
        jest.spyOn(component, 'props', 'get').mockReturnValue({ maxIntegerDigits: 5 });

        const eventObject = {
          event: {
            currentTarget: {
              value: testCase.originalNumberAsString,
            },
          },
        };

        component.onInput(eventObject);
        expect(eventObject.event.currentTarget.value).toEqual(testCase.expectedResult);
      });
    });

    it(`should allow for any amount of digits if not set`, () => {
      jest.spyOn(component, 'props', 'get').mockReturnValue({ maxIntegerDigits: null });

      const eventObject = {
        event: {
          currentTarget: {
            value: '123456789.4561',
          },
        },
      };

      component.onInput(eventObject);
      expect(eventObject.event.currentTarget.value).toEqual('123456789.4561');
    });
  });
});
