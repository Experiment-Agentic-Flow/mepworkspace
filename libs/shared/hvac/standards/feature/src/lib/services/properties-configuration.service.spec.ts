import { TestBed } from '@angular/core/testing';

import { PropertiesConfigurationService } from './properties-configuration.service';
import { MeasurementType, UnitConversionService } from './unit-conversion.service';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('PropertiesConfigurationService', () => {
  let service: PropertiesConfigurationService;
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToLocaleNumberFormat(value) { return value },
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [{
        provide: UnitConversionService,
        useFactory: () => unitConversionServiceStub,
      }]
    });
    service = TestBed.inject(PropertiesConfigurationService);
  });

  describe('pasteEvent ', () => {
    [{ value: 'p', expectedValue: '0', previousValue: "0" },
    { value: '12', expectedValue: '112', previousValue: "1" },
    { value: '12.22', expectedValue: '12.22', previousValue: "" },
    { value: '-12', expectedValue: '12', previousValue: "" }].forEach(testCase => {
      it('should prevent keypress propagation for - key', () => {
        const event = {
          event:
          {
            originalEvent: {
              preventDefault() { },

              clipboardData: {

                getData(value: string) { return testCase.value; }
              },
              target: {
                selectionStart: 1,
                value: testCase.previousValue,
                selectionEnd: 2
              }
            }
          }

        };
        spyOn(event.event.originalEvent, "preventDefault");

        service.pasteEvent(event, MeasurementType.MassPerArea, /[^0-9.]/g);

        expect(event.event.originalEvent.target.value).toBe(testCase.expectedValue);
      });
    });
  });

  describe('keyDownValidator', () => {
    it('should prevent keypress propagation for - key', () => {
      const event = {
        event: {
          key: '-',
          preventDefault: jasmine.createSpy('preventDefault')
        }
      };
      service.keyDownValidator(event);
      expect(event.event.preventDefault).toHaveBeenCalled();
    });

    it('should not prevent keypress propagation for numeric keys', () => {
      const event = {
        event: {
          key: '1',
          preventDefault: jasmine.createSpy('preventDefault')
        }
      };
      service.keyDownValidator(event);
      expect(event.event.preventDefault).not.toHaveBeenCalled();
    });

    it('should not prevent keypress propagation for system keys', () => {
      const event = {
        event: {
          key: 'Enter',
          preventDefault: jasmine.createSpy('preventDefault')
        }
      };
      service.keyDownValidator(event);
      expect(event.event.preventDefault).not.toHaveBeenCalled();
    });
  });
});
