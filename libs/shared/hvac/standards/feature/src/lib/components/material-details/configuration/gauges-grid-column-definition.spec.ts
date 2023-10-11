import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { GaugesGridColumnDefinition } from './gauges-grid-column-definition';
import { StateService } from 'libs/shared/hvac/hvac-settings/feature/src/lib/application-services/state.service';
import { of } from 'rxjs';
import { UnitConversionService } from '../../../services/unit-conversion.service';
import { ValidationRule } from 'devextreme/common';

describe('GaugesGridColumnDefinition', () => {
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToDisplay() { return 0.0 },
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [GaugesGridColumnDefinition,
        {
          provide: StateService, useValue: {
            userSettings$: of({
              measurementUnit: "MetricScale"
            }),
            region$: of('US')
          }
        },
        {
          provide: UnitConversionService,
          useFactory: () => unitConversionServiceStub,
        }
      ],
    });
  });

  describe('configure gauges columns', () => {
    describe('weight column', () => {
      const cases = [
        {
          isMetric: true,
          expectedCaption: 'metric (metric/metric)'
        },
        {
          isMetric: false,
          expectedCaption: 'imperial (imperial/imperial)'
        },
      ];

      const validRulesMetricWeight: ValidationRule[] = [
        {
          type: 'range',
          min: 0.0,
          max: UnitConversionService.maxMetricWeightValue,
          message: 'hvacStandards.materials.validationErrorMessage999999.99999.',
        },
      ];

      const validRulesImperialWeight: ValidationRule[] = [
        {
          type: 'range',
          min: 0.0,
          max: UnitConversionService.maxImperialWeightValue,
          message: 'hvacStandards.materials.validationErrorMessage204816.14362.',
        },
      ];

      cases.forEach((testData) => {
        it(`should configure the weight caption according to the isMetric value`, () => {
          TestBed.overrideProvider(UnitConversionService, {
            useValue: {
              isMetric: testData.isMetric
            }
          });

          const transloco = TestBed.inject(TranslocoService);
          transloco.translate = () => {
            return testData.isMetric ? <any>'metric' : 'imperial';
          };
          const definitions = TestBed.inject(GaugesGridColumnDefinition);

          expect(definitions.weight.caption).toEqual(testData.expectedCaption);
        });
      });

      [
        {
          isMetric: true,
          validationRules: validRulesMetricWeight,
        },
        {
          isMetric: false,
          validationRules: validRulesImperialWeight,
        },
      ].forEach((testData) => {
        it(`should configure the weight validation rules according to the isMetric value`, () => {
          TestBed.overrideProvider(UnitConversionService, {
            useValue: {
              isMetric: testData.isMetric
            }
          });

          const transloco = TestBed.inject(TranslocoService);
          spyOn(transloco, "translate").and.returnValue(testData.validationRules[0].message);

          const definitions = TestBed.inject(GaugesGridColumnDefinition);

          expect(definitions.weight.validationRules).toEqual(testData.validationRules);
        });
      });

      it('should call keyDownValidator when onKeyDown is triggered', () => {
        const event = {};

        const definitions = TestBed.inject(GaugesGridColumnDefinition);
        spyOn(definitions, 'keyDownValidator');

        const options = definitions.weight.editorOptions;
        options.onKeyDown(event);

        expect(definitions.keyDownValidator).toHaveBeenCalledWith(event);
      });

      it('should call pasteEvent when onPaste is triggered', () => {
        const definitions = TestBed.inject(GaugesGridColumnDefinition);
        const event = {};
        spyOn(definitions, 'pasteEvent');

        const options = definitions.weight.editorOptions;
        options.onPaste(event);

        expect(definitions.pasteEvent).toHaveBeenCalledWith(event);
      });

    });

    describe('flat sheet price column', () => {
      const cases = [
        {
          isMetric: true,
          expectedCaption: 'metric ($/metric)',
          region: "US"
        },
        {
          isMetric: false,
          expectedCaption: 'imperial ($/imperial)',
          region: "US"
        },
        {
          isMetric: true,
          expectedCaption: 'metric (£/metric)',
          region: "UK"
        },
        {
          isMetric: false,
          expectedCaption: 'imperial (£/imperial)',
          region: "UK"
        },
      ];

      const validRulesMetricFlatSheetPrice: ValidationRule[] = [
        {
          type: 'range',
          min: 0.0,
          max: UnitConversionService.maxMetricFlatSheetPriceValue,
          message: 'hvacStandards.materials.validationErrorMessage999999.9999.'
        },
      ];

      const validRulesImperialFlatSheetPrice: ValidationRule[] = [
        {
          type: 'range',
          min: 0.0,
          max: UnitConversionService.maxImperialFlatSheetPriceValue,
          message: 'hvacStandards.materials.validationErrorMessage453592.3700.',
        },
      ];

      cases.forEach((testData) => {
        it(`should configure the flat sheet price caption according to the isMetric value`, () => {
          TestBed.overrideProvider(StateService, {
            useValue: {
              region$: of(testData.region)
            }
          });
          TestBed.overrideProvider(UnitConversionService, {
            useValue: {
              isMetric: testData.isMetric
            }
          });

          const transloco = TestBed.inject(TranslocoService);
          transloco.translate = () => {
            return testData.isMetric ? <any>'metric' : 'imperial';
          };

          const definitions = TestBed.inject(GaugesGridColumnDefinition);

          expect(definitions.flatSheetPrice.caption).toEqual(testData.expectedCaption);
        });
      });

      [
        {
          isMetric: true,
          validationRules: validRulesMetricFlatSheetPrice,
        },
        {
          isMetric: false,
          validationRules: validRulesImperialFlatSheetPrice,
        },
      ].forEach((testData) => {
        it(`should configure the flat sheet price validation rules according to the isMetric value`, () => {
          TestBed.overrideProvider(UnitConversionService, {
            useValue: {
              isMetric: testData.isMetric
            }
          });

          const transloco = TestBed.inject(TranslocoService);
          spyOn(transloco, "translate").and.returnValue(testData.validationRules[0].message);

          const definitions = TestBed.inject(GaugesGridColumnDefinition);

          expect(definitions.flatSheetPrice.validationRules).toEqual(testData.validationRules);
        });
      });

      it('should call keyDownValidator when onKeyDown is triggered', () => {
        const event = {};

        const definitions = TestBed.inject(GaugesGridColumnDefinition);
        spyOn(definitions, 'keyDownValidator');

        const options = definitions.flatSheetPrice.editorOptions;
        options.onKeyDown(event);

        expect(definitions.keyDownValidator).toHaveBeenCalledWith(event);
      });

      it('should call pasteEvent when onPaste is triggered', () => {
        const definitions = TestBed.inject(GaugesGridColumnDefinition);
        const event = {};
        spyOn(definitions, 'pasteEvent');

        const options = definitions.flatSheetPrice.editorOptions;
        options.onPaste(event);

        expect(definitions.pasteEvent).toHaveBeenCalledWith(event);
      });

    });
  });

  describe('keyDownValidator', () => {
    let definitions;

    beforeEach(() => {
      definitions = TestBed.inject(GaugesGridColumnDefinition);

    });
    it('should prevent keypress propagation for - key', () => {
      const event = {
        event: {
          key: '-',
          preventDefault: jasmine.createSpy('preventDefault')
        }
      };
      definitions.keyDownValidator(event);
      expect(event.event.preventDefault).toHaveBeenCalled();
    });

    it('should not prevent keypress propagation for numeric keys', () => {
      const event = {
        event: {
          key: '1',
          preventDefault: jasmine.createSpy('preventDefault')
        }
      };
      definitions.keyDownValidator(event);
      expect(event.event.preventDefault).not.toHaveBeenCalled();
    });
  });

  describe('pasteEvent ', () => {
    let definitions;

    beforeEach(() => {
      definitions = TestBed.inject(GaugesGridColumnDefinition);

    });
    [{ value: 'p', expectedValue: '0', previousValue:""}, { value: '12', expectedValue: '112',previousValue:"1" }, { value: '-12', expectedValue: '12',previousValue:"" }].forEach(testCase => {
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
                selectionEnd: 5
              }
            }
          }

        };
        spyOn(event.event.originalEvent, "preventDefault");

        definitions.pasteEvent(event);

        expect(event.event.originalEvent.target.value).toBe(testCase.expectedValue);
      });
    });
  });
});
