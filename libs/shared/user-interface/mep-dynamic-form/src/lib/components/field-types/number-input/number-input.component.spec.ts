import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomNumberInputFieldTypeComponent } from './number-input.component';
import { DxNumberBoxComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';

describe('MepDynamicFormComponent', () => {
  let component: CustomNumberInputFieldTypeComponent;
  let fixture: ComponentFixture<CustomNumberInputFieldTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        CustomNumberInputFieldTypeComponent,
        MockComponent(DxNumberBoxComponent),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomNumberInputFieldTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('get inputType', () => {
    it('should return the input type provided in the additional properties in the base class', () => {
      spyOnProperty(component, "props").and.returnValue({
        type: "test"
      });
      expect(component.inputType).toEqual('test');
    });

    it('should return "text" of the input type provided in the additional properties hasnt been set', () => {
      spyOnProperty(component, "props").and.returnValue({});
      expect(component.inputType).toEqual('text');
    });
  });

  describe('ngOnInit', () => {
    it('should set the default value and number format from the form config', () => {
      spyOnProperty(component, "props").and.returnValue({
        defaultValue: 25,
        numberFormat: "##test##"
      });

      component.ngOnInit();

      expect(component.defaultValue).toEqual(25);
      expect(component.numberFormat).toEqual("##test##");
    });
  });

  describe('onInput', () => {
    [
      { originalNumberAsString: "567", expectedResult: "567", locale: "en" },
      { originalNumberAsString: "567", expectedResult: "567", locale: "fr" },
      { originalNumberAsString: "12345678", expectedResult: "12345678", locale: "en" },
      { originalNumberAsString: "12345678", expectedResult: "12345678", locale: "fr" },
      { originalNumberAsString: "123456789", expectedResult: "23456789", locale: "en" },
      { originalNumberAsString: "123456789", expectedResult: "23456789", locale: "fr" },
      { originalNumberAsString: "1234567.89", expectedResult: "34567.89", locale: "en" },
      { originalNumberAsString: "1,234,567.89", expectedResult: "34,567.89", locale: "en" },
      { originalNumberAsString: new Intl.NumberFormat('fr-fr').format(1234567.89), 
      expectedResult: new Intl.NumberFormat('fr-fr').format(34567.89), locale: "fr-fr" },
      { originalNumberAsString: new Intl.NumberFormat('fr-ch').format(1234567.89), 
      expectedResult: new Intl.NumberFormat('fr-ch').format(34567.89), locale: "fr-ch" },
    ].forEach((testCase) => {
      it(`should remove any extra digits from the front of the number if the value is more digits than the max length provided in the form config 
        should allow for different locales
        and ignore locale formating if not set on the controls formatting`, () => {
        spyOnProperty(navigator, "language").and.returnValue(testCase.locale);
        spyOnProperty(component, "props").and.returnValue({ maxLength: 8 });
       
        const eventObject = {
          event: {
            currentTarget: {
              value: testCase.originalNumberAsString
            }
          }
        }

        component.onInput(eventObject)
        expect(eventObject.event.currentTarget.value).toEqual(testCase.expectedResult);
      });
    });
  });
});
