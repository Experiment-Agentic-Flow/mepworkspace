import { TestBed } from '@angular/core/testing';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockModule } from 'ng-mocks';
import { SelectModelPropertiesColumnDefinition } from './select-model-properties-grid-column-definition';
import { SelectModelPropertiesRowSelectorCellTemplate } from './select-model-properties-row-selector-cell-template/select-model-properties-row-selector-cell-template';

describe('SelectModelPropertiesColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MockModule(NgSelectModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        SelectModelPropertiesColumnDefinition,
      ],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'selection',
        expected: {
          type: 'selection',
          headerCellTemplate: 'defaultHeaderCell',
          customCellTemplate: {
            templateName: 'rowSelectTemplate',
            component: SelectModelPropertiesRowSelectorCellTemplate
          },
          cssClass: 'large-checkbox',
          width: '10%'
        },
      },
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          alignment: 'left',
          allowSorting: false,
          cssClass: 'read-only-cell',
          width: '45%',
        },
      },
      {
        propertyName: 'setName',
        expected: {
          dataField: 'setName',
          alignment: 'left',
          allowSorting: false,
          cssClass: 'read-only-cell',
          width: '45%',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(SelectModelPropertiesColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('calculated cell value for type', () => {
    beforeEach(() => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'caption';
      };
    });

    it('should return the type if it exists', () => {
      const expectedType = 'type1';
      const definitions = TestBed.inject(SelectModelPropertiesColumnDefinition);
      const typeDefinition = definitions.type;

      const result = typeDefinition.calculateCellValue({ type: expectedType });

      expect(result).toEqual(expectedType);
    });

    it('should return empty string if type is not defined', () => {
      const definitions = TestBed.inject(SelectModelPropertiesColumnDefinition);
      const typeDefinition = definitions.type;

      const result = typeDefinition.calculateCellValue({});

      expect(result).toEqual('');
    });
  });

  describe('sortingMethod', () => {
    it('should return -1 when value1 is undefine', () => {
      const definitions = TestBed.inject(SelectModelPropertiesColumnDefinition);

      const result = definitions.sortingMethod(undefined, 'test-2');
      expect(result).toBe(-1);
    });

    it('should return 0 when value 1 & value2 are undefine', () => {
      const definitions = TestBed.inject(SelectModelPropertiesColumnDefinition);

      const result = definitions.sortingMethod(undefined, undefined);
      expect(result).toBe(0);
    });

    it('should return 1 when value2 is undefine', () => {
      const definitions = TestBed.inject(SelectModelPropertiesColumnDefinition);

      const result = definitions.sortingMethod('test-1', undefined);
      expect(result).toBe(1);
    });

    it('should return zero if two strings are equal', () => {
      const definitions = TestBed.inject(SelectModelPropertiesColumnDefinition);

      const result = definitions.sortingMethod('test-1', 'test-1');
      expect(result).toBe(0);
    });

    it('should return -1 if values are different by numeric ascending', () => {
      const definitions = TestBed.inject(SelectModelPropertiesColumnDefinition);

      const result = definitions.sortingMethod('test 1', 'test 2');
      expect(result).toBe(-1);
    });

    it('should return 1 if values are different by numeric descending', () => {
      const definitions = TestBed.inject(SelectModelPropertiesColumnDefinition);

      const result = definitions.sortingMethod('test 2', 'test 1');
      expect(result).toBe(1);
    });
  });
});
