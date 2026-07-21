import { TestBed } from '@angular/core/testing';

import { PropertiesConfigurationService } from './properties-configuration.service';
import { MeasurementType, UnitConversionService } from './unit-conversion.service';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('PropertiesConfigurationService', () => {
  let service: PropertiesConfigurationService;
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToLocaleNumberFormat(value) {
      return value;
    },
    convertToInvariantNumber(value: string) {},
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        {
          provide: UnitConversionService,
          useFactory: () => unitConversionServiceStub,
        },
      ],
    });
    service = TestBed.inject(PropertiesConfigurationService);
  });

  describe('pasteEvent ', () => {
    [
      { value: 'p', expectedValue: '0', previousValue: '0', numberValue: NaN },
      { value: '12', expectedValue: '112', previousValue: '1', numberValue: 112 },
      { value: '122,2', expectedValue: '11,222', previousValue: '1', numberValue: 11222 },
      { value: '12.22', expectedValue: '12.22', previousValue: '', numberValue: 12.22 },
      { value: '1.22', expectedValue: '12.22', previousValue: '12.22', numberValue: NaN },
      { value: '-12', expectedValue: '12', previousValue: '', numberValue: 12 },
    ].forEach((testCase) => {
      it('should prevent keypress propagation for - key', () => {
        const event = {
          event: {
            originalEvent: {
              preventDefault() {},

              clipboardData: {
                getData(value: string) {
                  return testCase.value;
                },
              },
              target: {
                selectionStart: 1,
                value: testCase.previousValue,
                selectionEnd: 2,
              },
            },
          },
        };
        let unitService = TestBed.inject(UnitConversionService);
        jest.spyOn(event.event.originalEvent, 'preventDefault');
        jest.spyOn(unitService, 'convertToInvariantNumber').mockReturnValue(testCase.numberValue);
        jest.spyOn(unitService, 'convertToLocaleNumberFormat').mockReturnValue(testCase.expectedValue);

        service.pasteEvent(event, MeasurementType.MassPerArea, /[^0-9.]/g);

        expect(event.event.originalEvent.target.value).toBe(testCase.expectedValue);
        expect(unitService.convertToInvariantNumber).toHaveBeenCalled();
      });
    });
  });

  describe('keyDownValidator', () => {
    it('should prevent keypress propagation for - key', () => {
      const event = {
        event: {
          key: '-',
          preventDefault: jest.fn().mockReturnValue('preventDefault'),
        },
      };
      service.keyDownValidator(event);
      expect(event.event.preventDefault).toHaveBeenCalled();
    });

    it('should not prevent keypress propagation for numeric keys', () => {
      const event = {
        event: {
          key: '1',
          preventDefault: jest.fn().mockReturnValue('preventDefault'),
        },
      };
      service.keyDownValidator(event);
      expect(event.event.preventDefault).not.toHaveBeenCalled();
    });

    it('should not prevent keypress propagation for system keys', () => {
      const event = {
        event: {
          key: 'Enter',
          preventDefault: jest.fn().mockReturnValue('preventDefault'),
        },
      };
      service.keyDownValidator(event);
      expect(event.event.preventDefault).not.toHaveBeenCalled();
    });
  });
});
