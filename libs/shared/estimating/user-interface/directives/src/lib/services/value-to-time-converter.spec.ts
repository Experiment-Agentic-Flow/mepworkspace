import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ValueToTimeConverter } from './value-to-time-converter';

describe('ValueToTimeConverter', () => {
  let service: ValueToTimeConverter;
  const translocoService = <any>{
    translate(value: any) {
      switch (value) {
        case 'sharedEstimatingUserInterfaceDirectives.hour':
          return 'h';
        case 'sharedEstimatingUserInterfaceDirectives.min':
          return 'min';
        case 'sharedEstimatingUserInterfaceDirectives.per':
          return 'per';
        default:
          return value;
      }
    },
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
      providers: [ValueToTimeConverter, { provide: TranslocoService, useFactory: () => translocoService }],
    });

    service = TestBed.inject(ValueToTimeConverter);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getValueAsTime', () => {
    [
      {
        value: 1.5,
        unit: 2,
        useUnit: true,
        expectedTimeString: '1.500 (1 h 30 min) per 2\n0.750 (45 min) per 1',
      },
      { value: 2.25, unit: 1, useUnit: true, expectedTimeString: '2.250 (2 h 15 min) per 1' },
      { value: 0.5, unit: 1, useUnit: true, expectedTimeString: '0.500 (30 min) per 1' },
      { value: 0, unit: 1, useUnit: true, expectedTimeString: '0.000 per 1' },
      { value: 0.5, unit: 1, useUnit: false, expectedTimeString: '0.500 (30 min)' },
      { value: 2.25, unit: 1, useUnit: false, expectedTimeString: '2.250 (2 h 15 min)' },
    ].forEach((testObject) => {
      it('should return a formatted tooltip string for unit > 1', () => {
        expect(service.formatValueToHoursAndMinutes(testObject.value, testObject.unit, testObject.useUnit)).toEqual(
          testObject.expectedTimeString
        );
      });
    });

    it('should use cached converted string  when available', () => {
      const value = 2.25;
      const unit = 1;
      const formatValueToHoursAndMinutesSpy = jest.spyOn(service as any, 'formatValueWithTimeUnits');
      const firstResult = service.formatValueToHoursAndMinutes(value, unit, true);
      expect(formatValueToHoursAndMinutesSpy).toHaveBeenCalledTimes(1);

      formatValueToHoursAndMinutesSpy.mockClear();
      const secondResult = service.formatValueToHoursAndMinutes(value, unit, true);

      expect(firstResult).toEqual(secondResult);
      expect(formatValueToHoursAndMinutesSpy).not.toHaveBeenCalled();
    });
  });

  describe('calculateValueAsTime', () => {
    it('should calculate hours and minutes correctly for a number', () => {
      const number = 1.75;
      const result = (service as any).calculateValueAsTime(number);
      expect(result.hours).toBe(1);
      expect(result.minutes).toBe(45.0);
      expect(result.value).toBe('1.750');
    });

    it('should handle zero value', () => {
      const number = 0;
      const result = (service as any).calculateValueAsTime(number);
      expect(result.hours).toBe(0);
      expect(result.minutes).toBe(0.0);
      expect(result.value).toBe('0.000');
    });

    it('should handle integer value', () => {
      const number = 2;
      const result = (service as any).calculateValueAsTime(number);
      expect(result.hours).toBe(2);
      expect(result.minutes).toBe(0.0);
      expect(result.value).toBe('2.000');
    });

    [null, undefined, 'notNumber'].forEach((value) => {
      it(`should handle ${value} value`, () => {
        const result = (service as any).calculateValueAsTime(value);
        expect(result.hours).toBe(0);
        expect(result.minutes).toBe(0.0);
        expect(result.value).toBe('0.000');
      });
    });
  });
});
