import { TestBed } from '@angular/core/testing';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule } from 'ng-mocks';
import { ModelGridColumnDefinition } from './model-grid-column-definition';

describe('ModelGridColumnDefinition', () => {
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
        ModelGridColumnDefinition,
      ],
    });
  });

  describe('configure model grid columns', () => {
    const cases = [
      {
        propertyName: 'selection',
        expected: { type: 'selection', headerCellTemplate: 'multiSelection', cssClass: 'large-checkbox', width: '5%' },
      },
      {
        propertyName: 'thumbnailPath',
        expected: { dataField: 'activeVersion.thumbnailPath', alignment: 'left', cssClass: 'read-only-cell', width: '12%' },
      },
      {
        propertyName: 'name',
        expected: {
          dataField: 'activeVersion.name',
          alignment: 'left',
          allowSorting: true,
          cssClass: 'read-only-cell',
          width: '24%',
          validationRules: [{ type: 'required', message: 'caption' }],
        },
      },
      {
        propertyName: 'version',
        expected: {
          dataField: 'activeVersion.versionText',
          alignment: 'left',
          allowSorting: true,
          allowEditing: true,
          width: '7%',
          cssClass: 'editable-cell',
        },
      }
        ,{
        propertyName: 'status',
        expected: {
          dataField: 'status',
          alignment: 'left',
          showEditorAlways: false,
          cssClass: 'editable-dropdown-cell',
          width: '14%',
        },
      },
      {
        propertyName: 'uploaded',
        expected: {
          dataField: 'activeVersion.uploadedAt',
          alignment: 'left',
          cssClass: 'read-only-cell',
          dataType: 'date',
          width: '25%',
        },
      },
      {
        propertyName: 'showHidePreviousVersions',
        expected: {
          dataField: 'previousVersions',
          caption: '',
          cssClass: 'read-only-cell',
          width: '13%',
          allowResizing: false,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(ModelGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          switch (key) {
            case 'validationRules':
              const rules = definitions[testData.propertyName].validationRules.filter((rule) => rule.type !== 'async');
              expect(rules).toEqual(testData.expected.validationRules);
              break;

            default:
              expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
          }
        });
      });
    });
  });
  describe('sortingMethod', () => {
    it('should return -1 when value1 is undefine', () => {
      const definitions = TestBed.inject(ModelGridColumnDefinition);

      const result = definitions.sortingMethod(undefined, 'test-2');
      expect(result).toBe(-1);
    });

    it('should return 0 when value 1 & value2 are undefine', () => {
      const definitions = TestBed.inject(ModelGridColumnDefinition);

      const result = definitions.sortingMethod(undefined, undefined);
      expect(result).toBe(0);
    });

    it('should return 1 when value2 is undefine', () => {
      const definitions = TestBed.inject(ModelGridColumnDefinition);

      const result = definitions.sortingMethod('test-1', undefined);
      expect(result).toBe(1);
    });

    it('should return zero if two strings are equal', () => {
      const definitions = TestBed.inject(ModelGridColumnDefinition);

      const result = definitions.sortingMethod('test-1', 'test-1');
      expect(result).toBe(0);
    });

    it('should return -1 if values are different by numeric ascending', () => {
      const definitions = TestBed.inject(ModelGridColumnDefinition);

      const result = definitions.sortingMethod('test 1', 'test 2');
      expect(result).toBe(-1);
    });

    it('should return 1 if values are different by numeric descending', () => {
      const definitions = TestBed.inject(ModelGridColumnDefinition);

      const result = definitions.sortingMethod('test 2', 'test 1');
      expect(result).toBe(1);
    });
  });

});
