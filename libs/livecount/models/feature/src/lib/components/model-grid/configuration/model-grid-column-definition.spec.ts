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
          width: '25%',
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
          width: '70px',
          cssClass: 'editable-cell',
        },
      },
      {
        propertyName: 'versionIcon',
        expected: {
          dataField: 'newestAvailableVersion',
          caption: '',
          alignment: 'left',
          cssClass: 'read-only-cell',
          width: '50px',
          allowEditing: false,
          allowSorting: false,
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
          allowSorting: true,
        },
      },
      {
        propertyName: 'uploaded',
        expected: {
          dataField: 'activeVersion.uploadedAt',
          alignment: 'left',
          cssClass: 'read-only-cell',
          dataType: 'date',
          width: 'calc(44% - 370px)', // 44% is the combined width of the other percentage-based columns; 370px is the combined width of the fixed-width columns
          allowSorting: true,
        },
      },
      {
        propertyName: 'showHidePreviousVersions',
        expected: {
          dataField: 'previousVersions',
          caption: '',
          cssClass: 'read-only-cell',
          width: '250px',
          allowResizing: false,
          allowSorting: false,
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

  describe('uploaded column date formatting', () => {
    const testDate = new Date(2026, 4, 15); // 15 May 2026

    it('should format date as MM/DD/YYYY when active lang is en-US', () => {
      // Arrange
      const transloco = TestBed.inject(TranslocoService);
      transloco.getActiveLang = () => 'en-US';
      const definitions = TestBed.inject(ModelGridColumnDefinition);

      // Act
      const formatted = definitions.uploaded.format.formatter(testDate);

      // Assert
      expect(formatted).toBe('05/15/2026');
    });

    it('should format date as DD/MM/YYYY when active lang is en-GB', () => {
      // Arrange
      const transloco = TestBed.inject(TranslocoService);
      transloco.getActiveLang = () => 'en-GB';
      const definitions = TestBed.inject(ModelGridColumnDefinition);

      // Act
      const formatted = definitions.uploaded.format.formatter(testDate);

      // Assert
      expect(formatted).toBe('15/05/2026');
    });

    it('should produce different date formats for en-US and en-GB', () => {
      // Arrange
      const transloco = TestBed.inject(TranslocoService);

      transloco.getActiveLang = () => 'en-US';
      const usDefinitions = TestBed.inject(ModelGridColumnDefinition);
      const usFormatted = usDefinitions.uploaded.format.formatter(testDate);

      transloco.getActiveLang = () => 'en-GB';
      const gbFormatted = TestBed.inject(ModelGridColumnDefinition).uploaded.format.formatter(testDate);

      // Assert
      expect(usFormatted).not.toBe(gbFormatted);
    });
  });

  describe('version column sort configuration', () => {
    it('version column should have sortOrder asc', () => {
      const definitions = TestBed.inject(ModelGridColumnDefinition);
      expect(definitions.version.sortOrder).toBe('asc');
    });

    it('version column should have sortIndex 0', () => {
      const definitions = TestBed.inject(ModelGridColumnDefinition);
      expect(definitions.version.sortIndex).toBe(0);
    });

    it('version column should have a sortingMethod defined', () => {
      const definitions = TestBed.inject(ModelGridColumnDefinition);
      expect(definitions.version.sortingMethod).toBeDefined();
    });

    it('name column should not have a default sortOrder', () => {
      const definitions = TestBed.inject(ModelGridColumnDefinition);
      expect(definitions.name.sortOrder).toBeUndefined();
    });
  });

});
