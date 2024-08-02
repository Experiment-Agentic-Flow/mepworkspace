import { AssemblyItemsGridDefinition, CalculationBaseTypeCombination } from './assembly-items-grid-column-definition';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyItemQuantityCellTemplateComponent } from '@hcworkspace/hcui/takeoff/assemblies/ui';
import { AssemblyItemFrequencyCellTemplateComponent } from '@hcworkspace/hcui/takeoff/assemblies/ui';

describe('AssemblyItemsGridDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        AssemblyItemsGridDefinition,
        provideTranslocoLocale(),
      ],
    });
  });

  describe('configure assembly items grid columns', () => {
    const cases = [
      {
        column: 'itemDescription',
        expected: {
          alignment: 'left',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'itemDescription',
          width: '34%',
        },
      },
      {
        column: 'sizeString',
        expected: {
          alignment: 'left',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'size',
          width: '12%',
        },
      },
      {
        column: 'base',
        expected: {
          alignment: 'left',
          allowEditing: true,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'measureType',
          width: '12%',
        },
      },
      {
        column: 'howMany',
        expected: {
          alignment: 'right',
          allowEditing: true,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'quantity',
          width: '15%',
          editorOptions: { format: '#0.00', step: 0 },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              message: 'assembliesTakeoffFeature.assemblyItems.assemblyItemCountValidationRangeMessage',
            },
          ],
        },
      },
      {
        column: 'howOften',
        expected: {
          alignment: 'right',
          allowEditing: true,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'frequency',
          calculateDisplayValue: '',
          width: '15%',
          editorOptions: { format: '#0.00', step: 0 },
          validationRules: [
            {
              type: 'range',
              min: 0.01,
              message: 'assembliesTakeoffFeature.assemblyItems.assemblyItemFrequencyValidationRangeMessage',
            },
          ],
        },
      },
      {
        column: 'totalQuantity',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          cellTemplate: 'precisionOneCell',
          dataField: 'totalQuantity',
          width: '12%',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should check the definition of ${testData.column} column`, () => {
        const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);
        expect(assemblyGridDefinition[testData.column].alignment).toEqual(testData.expected.alignment);
        expect(assemblyGridDefinition[testData.column].allowEditing).toEqual(testData.expected.allowEditing);
        expect(assemblyGridDefinition[testData.column].allowResizing).toEqual(testData.expected.allowResizing);
        expect(assemblyGridDefinition[testData.column].allowSorting).toEqual(testData.expected.allowSorting);
        expect(assemblyGridDefinition[testData.column].allowReordering).toEqual(testData.expected.allowReordering);
        expect(assemblyGridDefinition[testData.column].caption).toBeDefined();
        expect(assemblyGridDefinition[testData.column].dataField).toEqual(testData.expected.dataField);
        expect(assemblyGridDefinition[testData.column].width).toEqual(testData.expected.width);
        expect(assemblyGridDefinition[testData.column].editorOptions).toEqual(testData.expected.editorOptions);
        expect(assemblyGridDefinition[testData.column].validationRules).toEqual(testData.expected.validationRules);
      });
    });

    it('should check the cellTemplate definition for howMany column', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);

      expect(assemblyGridDefinition.howMany.customCellTemplate.templateName).toEqual('itemQuantityCellTemplate');
      expect(typeof assemblyGridDefinition.howMany.customCellTemplate.component).toEqual(
        typeof AssemblyItemQuantityCellTemplateComponent
      );
    });

    it('should check the cellTemplate definition for howOften column', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);

      expect(assemblyGridDefinition.howOften.customCellTemplate.templateName).toEqual(
        'itemFrequencyCellTemplate'
      );
      expect(typeof assemblyGridDefinition.howOften.customCellTemplate.component).toEqual(
        typeof AssemblyItemFrequencyCellTemplateComponent
      );
    });

    it('should check the cellTemplate definition for total column', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);

      expect(assemblyGridDefinition.totalQuantity.cellTemplate).toEqual('precisionOneCell');
    });

    it('should have two decimal places for howMany column value', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);

      expect(assemblyGridDefinition.howMany.customizeText({ value: 1.1234 })).toEqual('1.12');
    });

    it('should have two decimal places for howOften column value', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);

      expect(assemblyGridDefinition.howOften.customizeText({ value: 1.1234 })).toEqual('1.12');
    });

    [
      {
        calculationBase: CalculationBaseType.Count,
        text: 'Count',
      },
      {
        calculationBase: CalculationBaseType.Length,
        text: 'Length',
      },
      {
        calculationBase: CalculationBaseType.Absolute,
        text: 'Absolute',
      },
    ].forEach((testCase) => {
      it('baseCalculateDisplayValue should return the translated value for base column', () => {
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.returnValue(testCase.text);

        const lineItem = {
          calculationBase: testCase.calculationBase,
        };

        const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);

        expect(assemblyGridDefinition.baseNewCalculateDisplayValue(lineItem)).toEqual(testCase.text);
      });
    });

    [
      {
        measureType: ItemMeasureType.Count,
        text: 'Count',
      },
      {
        measureType: ItemMeasureType.Length,
        text: 'Length',
      },
    ].forEach((testCase) => {
      it('baseCalculateDisplayValue should return the translated value for base column', () => {
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.returnValue(testCase.text);

        const lineItem = {
          measureType: testCase.measureType,
        };

        const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);

        expect(assemblyGridDefinition.baseCalculateDisplayValue(lineItem)).toEqual(testCase.text);
      });
    });

    it('should lookup the values for base column', () => {
      const expectedResult = <any>[
        {
          baseKey: 'count',
          baseTranslation: 'Count',
        },
        {
          baseKey: 'length',
          baseTranslation: 'Length',
        },
      ];
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = (text) => {
        if (text === 'assembliesTakeoffFeature.assemblyItems.count') {
          return <any>'Count';
        }
        if (text === 'assembliesTakeoffFeature.assemblyItems.length') {
          return <any>'Length';
        }
      };

      const gridConfigFactory = TestBed.inject(AssemblyItemsGridDefinition);
      const result = (gridConfigFactory.base.lookup.dataSource as Function)().store;

      expect(result).toEqual(expectedResult);
    });

    it('should lookup the values for baseNew column', () => {
      const expectedResult = <any>[
        {
          baseKey: 'Count',
          baseTranslation: 'Count',
        },
        {
          baseKey: 'Length',
          baseTranslation: 'Length',
        },
        {
          baseKey: 'Absolute',
          baseTranslation: 'Absolute',
        },
      ];
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = (text) => {
        if (text === 'assembliesTakeoffFeature.assemblyItems.count') {
          return <any>'Count';
        }
        if (text === 'assembliesTakeoffFeature.assemblyItems.length') {
          return <any>'Length';
        }
        if (text === 'assembliesTakeoffFeature.assemblyItems.absolute') {
          return <any>'Absolute';
        }
      };

      const gridConfigFactory = TestBed.inject(AssemblyItemsGridDefinition);
      const result = (gridConfigFactory.baseNew.lookup.dataSource as Function)().store;

      expect(result).toEqual(expectedResult);
    });
  });

  describe('getBaseNewValues ', () => {
    it('should call allowedBaseValuesCallback and return the expected entries', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);
      assemblyGridDefinition.registerBaseValuesCallback(() => CalculationBaseTypeCombination.All);

      const entries = assemblyGridDefinition.getBaseNewValues(null);
      expect(entries.length).toEqual(3);
      expect(entries[0].baseKey).toEqual(CalculationBaseType.Count);
      expect(entries[1].baseKey).toEqual(CalculationBaseType.Length);
      expect(entries[2].baseKey).toEqual(CalculationBaseType.Absolute);
    });

    it('should call allowedBaseValuesCallback and return the expected entries', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);
      assemblyGridDefinition.registerBaseValuesCallback(() => CalculationBaseTypeCombination.CountAndAbsolute);

      const entries = assemblyGridDefinition.getBaseNewValues(null);
      expect(entries.length).toEqual(2);
      expect(entries[0].baseKey).toEqual(CalculationBaseType.Count);
      expect(entries[1].baseKey).toEqual(CalculationBaseType.Absolute);
    });

    it('should call allowedBaseValuesCallback and return the expected entries', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);
      assemblyGridDefinition.registerBaseValuesCallback(() => CalculationBaseTypeCombination.LengthAndAbsolute);

      const entries = assemblyGridDefinition.getBaseNewValues(null);
      expect(entries.length).toEqual(2);
      expect(entries[0].baseKey).toEqual(CalculationBaseType.Length);
      expect(entries[1].baseKey).toEqual(CalculationBaseType.Absolute);
    });

    it('should call allowedBaseValuesCallback and return the expected entries', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);
      assemblyGridDefinition.registerBaseValuesCallback(() => CalculationBaseTypeCombination.CountAndLength);

      const entries = assemblyGridDefinition.getBaseNewValues(null);
      expect(entries.length).toEqual(2);
      expect(entries[0].baseKey).toEqual(CalculationBaseType.Count);
      expect(entries[1].baseKey).toEqual(CalculationBaseType.Length);
    });

    it('should NOT call allowedBaseValuesCallback and return the expected entries', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);

      const entries = assemblyGridDefinition.getBaseNewValues(null);
      expect(entries.length).toEqual(3);
      expect(entries[0].baseKey).toEqual(CalculationBaseType.Count);
      expect(entries[1].baseKey).toEqual(CalculationBaseType.Length);
      expect(entries[2].baseKey).toEqual(CalculationBaseType.Absolute);
    });
  });
});
