import { TestBed } from '@angular/core/testing';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule } from 'ng-mocks';
import { VersionDrawingsColumnDefinition } from './version-drawings-column-definition';
import { DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';

describe('VersionDrawingsColumnDefinition', () => {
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
        VersionDrawingsColumnDefinition,
      ],
    });
  });

  describe('customCellTemplate for name column', () => {
    it('should have a customCellTemplate with correct templateName and component', () => {
      const definitions = TestBed.inject(VersionDrawingsColumnDefinition);
      const nameCol = definitions.name;
      expect(nameCol.customCellTemplate).toBeDefined();
      expect(nameCol.customCellTemplate.templateName).toBe('drawingFullNameCellTemplate');
      expect(nameCol.customCellTemplate.component).toBe(DrawingFullNameCellTemplateComponent);
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'selection',
        expected: { type: 'selection', headerCellTemplate: 'multiSelection', cssClass: 'large-checkbox', width: '10%' },
      },
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          alignment: 'left',
          allowSorting: true,
          cssClass: 'read-only-cell',
          width: '40%',
        },
      },
      {
        propertyName: 'versionText',
        expected: {
          dataField: 'versionText',
          alignment: 'left',
          allowSorting: true,
          cssClass: 'read-only-cell',
          width: '20%',
        },
      },
      {
        propertyName: 'uploaded',
        expected: {
          dataField: 'createdDate',
          alignment: 'left',
          cssClass: 'read-only-cell',
          dataType: 'date',
          width: '30%',
        },
      }
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(VersionDrawingsColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('Name calculateCellValue', () => {
    it(`should show first 250 characters if name exceeds 250 characters`, () => {
      const definitions = TestBed.inject(VersionDrawingsColumnDefinition);
      const langLengthText =
        'This is a free online calculator which counts the number of characters or letters in a text, useful for your tweets on Twitter, as well as a multitude of other applications This is a free online calculator which counts the number of characters or test';

      expect(definitions.name.calculateCellValue({ name: langLengthText })).not.toEqual(langLengthText);
    });

    it(`should show name if name not exceeds 250 characters`, () => {
      const definitions = TestBed.inject(VersionDrawingsColumnDefinition);

      expect(definitions.name.calculateCellValue({ name: 'Test' })).toEqual('Test');
    });

    it(`should check rowData have name property`, () => {
      const definitions = TestBed.inject(VersionDrawingsColumnDefinition);

      expect(definitions.name.calculateCellValue({ status: '' })).toBeUndefined();
    });
  });

  describe('versionText calculateCellValue', () => {
    it(`should show V1 if no version properties`, () => {
      const definitions = TestBed.inject(VersionDrawingsColumnDefinition);
      definitions.formatVersionText = (versionNumber: number) => { return 'V' + versionNumber };
      expect(definitions.versionText.calculateCellValue({ })).toEqual('V1');
    });

    it(`should use versionNumber if no versionText`, () => {
      const definitions = TestBed.inject(VersionDrawingsColumnDefinition);
      definitions.formatVersionText = (versionNumber: number) => { return 'V' + versionNumber };

      expect(definitions.versionText.calculateCellValue({ versionNumber: 3 })).toEqual('V3');
    });

    it(`should use versionText if present`, () => {
      const definitions = TestBed.inject(VersionDrawingsColumnDefinition);

      definitions.formatVersionText(3);
      expect(definitions.versionText.calculateCellValue({ versionText: 'Version 3', versionNumber: 3 })).toEqual('Version 3');
    });
  });

  describe('sortingMethod', () => {
    it('should return -1 when value1 is undefine', () => {
      const definitions = TestBed.inject(VersionDrawingsColumnDefinition);

      const result = definitions.sortingMethod(undefined, 'test-2');
      expect(result).toBe(-1);
    });

    it('should return 0 when value 1 & value2 are undefine', () => {
      const definitions = TestBed.inject(VersionDrawingsColumnDefinition);

      const result = definitions.sortingMethod(undefined, undefined);
      expect(result).toBe(0);
    });

    it('should return 1 when value2 is undefine', () => {
      const definitions = TestBed.inject(VersionDrawingsColumnDefinition);

      const result = definitions.sortingMethod('test-1', undefined);
      expect(result).toBe(1);
    });

    it('should return zero if two strings are equal', () => {
      const definitions = TestBed.inject(VersionDrawingsColumnDefinition);

      const result = definitions.sortingMethod('test-1', 'test-1');
      expect(result).toBe(0);
    });

    it('should return -1 if values are different by numeric ascending', () => {
      const definitions = TestBed.inject(VersionDrawingsColumnDefinition);

      const result = definitions.sortingMethod('test 1', 'test 2');
      expect(result).toBe(-1);
    });

    it('should return 1 if values are different by numeric descending', () => {
      const definitions = TestBed.inject(VersionDrawingsColumnDefinition);

      const result = definitions.sortingMethod('test 2', 'test 1');
      expect(result).toBe(1);
    });
  });
});
