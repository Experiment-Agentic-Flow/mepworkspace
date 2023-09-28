import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { GaugesGridColumnDefinition } from './gauges-grid-column-definition';
import { StateService } from 'libs/shared/hvac/hvac-settings/feature/src/lib/application-services/state.service';
import { of } from 'rxjs';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';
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
          message: 'hvacStandards.materials.validationErrors.weight.metricMax',
        },
      ];

      const validRulesImperialWeight: ValidationRule[] = [
        {
          type: 'range',
          min: 0.0,
          max: UnitConversionService.maxImperialWeightValue,
          message: 'hvacStandards.materials.validationErrors.weight.imperialMax',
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

      it(`should configure the weight caption `, () => {
        const definitions = TestBed.inject(GaugesGridColumnDefinition);

        spyOn(definitions, "updateInitialValue");
        definitions.weight.editorOptions.onInitialized();

        expect(definitions.updateInitialValue).toHaveBeenCalledTimes(1);
      });

      it('should call keyDownValidator when onKeyDown is triggered', () => {
        const event = {};

        const definitions = TestBed.inject(GaugesGridColumnDefinition);
        spyOn(definitions, 'keyDownValidator');

        const options = definitions.weight.editorOptions;
        options.onKeyDown(event);

        expect(definitions.keyDownValidator).toHaveBeenCalledWith(event);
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
          message: 'hvacStandards.materials.validationErrors.flatSheetPrice.metricMax',
        },
      ];

      const validRulesImperialFlatSheetPrice: ValidationRule[] = [
        {
          type: 'range',
          min: 0.0,
          max: UnitConversionService.maxImperialFlatSheetPriceValue,
          message: 'hvacStandards.materials.validationErrors.flatSheetPrice.imperialMax',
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

    
      it(`should configure the flat Sheet Price caption `, () => {
        const definitions = TestBed.inject(GaugesGridColumnDefinition);
        spyOn(definitions, "updateInitialValue");
        definitions.flatSheetPrice.editorOptions.onInitialized();

        expect(definitions.updateInitialValue).toHaveBeenCalledTimes(1);
      });

      it('should call keyDownValidator when onKeyDown is triggered', () => {
        const event = {};

        const definitions = TestBed.inject(GaugesGridColumnDefinition);
        spyOn(definitions, 'keyDownValidator');

        const options = definitions.weight.editorOptions;
        options.onKeyDown(event);

        expect(definitions.keyDownValidator).toHaveBeenCalledWith(event);
      });

    });
  });

  describe('truncateValue', () => {
    let definitions;
    let event;

    beforeEach(() => {
      definitions = TestBed.inject(GaugesGridColumnDefinition);
      event = { event: { target: { value: undefined } } };
    });

    [
      { input: '1234567', output: '123456' },
      { input: '123', output: '123' },
      { input: '1234567.1234', output: '123456.1234' },
      { input: '123,456.789', output: '123456.789' },
      { input: '123,123,123.123', output: '123123.123' },
    ].forEach((testCase) => {
      it(`should return ${testCase.output} given ${testCase.input}`, () => {
        event.event.target.value = testCase.input;

        definitions.truncateValue(event);

        expect(event.event.target.value).toEqual(testCase.output);
      });
    });
  });

  describe('updateInitialWeight', () => {
    let definitions;
    let event;

    beforeEach(() => {
      definitions = TestBed.inject(GaugesGridColumnDefinition);

    });
    it(`should return '3.12358' given 3.123576666686`, () => {
      const inputValue = '3.123576666686';
      const expectedValue = '3.12358';
      event = {
        component: {
          option(value: string, value2?: number): string {
            return inputValue;
          }
        }
      };

      spyOn(event.component, "option").and.callThrough();
      spyOn(unitConversionServiceStub, "convertToDisplay").and.returnValue(expectedValue);
      definitions.updateInitialValue(event, MeasurementType.MassPerArea);

      expect(event.component.option).toHaveBeenCalledWith('value')
      expect(event.component.option).toHaveBeenCalledWith('value', expectedValue)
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
});
