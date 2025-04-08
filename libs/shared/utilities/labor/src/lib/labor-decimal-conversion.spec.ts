import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { LaborDecimalConversion } from './labor-decimal-conversion';

describe('LaborDecimalConversion', () => {
  let service: LaborDecimalConversion;
  const translocoService = <any>{
    translate(value: any) {
      switch (value) {
        case 'utilitiesLabor.hour':
          return 'h';
        case 'utilitiesLabor.min':
          return 'min';
        case 'utilitiesLabor.per':
          return 'per';
        default:
          return value;
      }
    }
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
        LaborDecimalConversion,
        { provide: TranslocoService, useFactory: () => translocoService },
      ],
    })

    service = TestBed.inject(LaborDecimalConversion);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getLaborCustomToolTip', () => {
    [
      { labor: 1.5, laborUnit: 2, expectedTooltip: '1.500 (1 h 30 min) per 2\n0.750 (45 min) per 1' },
      { labor: 2.25, laborUnit: 1, expectedTooltip: '2.250 (2 h 15 min) per 1' },
      { labor: 0.5, laborUnit: 1, expectedTooltip: '0.500 (30 min) per 1' },
      { labor: 0, laborUnit: 1, expectedTooltip: '0.000 per 1' },
    ].forEach(testObject => {
      it('should return a formatted tooltip string for laborUnit > 1', () => {
        expect(service.getLaborCustomToolTip(testObject.labor, testObject.laborUnit)).toEqual(testObject.expectedTooltip);
      });
    });

    it('should use cached tooltip when available', () => {
      const labor = 2.25;
      const laborUnit = 1;
      const getDecimalLaborAsTimeStringSpy = jest.spyOn(service as any, 'getDecimalLaborAsTimeString');
      const firstResult = service.getLaborCustomToolTip(labor, laborUnit);
      expect(getDecimalLaborAsTimeStringSpy).toHaveBeenCalledTimes(1);

      getDecimalLaborAsTimeStringSpy.mockClear();
      const secondResult = service.getLaborCustomToolTip(labor, laborUnit);

      expect(firstResult).toEqual(secondResult);
      expect(getDecimalLaborAsTimeStringSpy).not.toHaveBeenCalled();
    });
  });

  describe('calculateDecimalLaborAsTime', () => {
    it('should calculate hours and minutes correctly for a decimal labor value', () => {
      const laborDecimalValue = 1.75;
      const result = (service as any).calculateDecimalLaborAsTime(laborDecimalValue);
      expect(result.h).toBe(1);
      expect(result.min).toBe(45.00);
      expect(result.decimalValue).toBe('1.750');
    });

    it('should handle zero labor value', () => {
      const laborDecimalValue = 0;
      const result = (service as any).calculateDecimalLaborAsTime(laborDecimalValue);
      expect(result.h).toBe(0);
      expect(result.min).toBe(0.00);
      expect(result.decimalValue).toBe('0.000');
    });

    it('should handle integer labor value', () => {
      const laborDecimalValue = 2;
      const result = (service as any).calculateDecimalLaborAsTime(laborDecimalValue);
      expect(result.h).toBe(2);
      expect(result.min).toBe(0.00);
      expect(result.decimalValue).toBe('2.000');
    });

    [null, undefined, 'notNumber'].forEach(value => {
      it(`should handle ${value} labor value`, () => {
        const result = (service as any).calculateDecimalLaborAsTime(value);
        expect(result.h).toBe(0);
        expect(result.min).toBe(0.00);
        expect(result.decimalValue).toBe('0.000');
      });
    });
  });
});
