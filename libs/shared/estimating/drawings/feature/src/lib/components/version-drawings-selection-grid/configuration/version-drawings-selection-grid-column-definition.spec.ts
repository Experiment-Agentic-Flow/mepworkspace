import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { VersionDrawingsSelectionGridColumnDefinition } from './version-drawings-selection-grid-column-definition';

describe('DrawingsSelectionGridColumnDefinition', () => {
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
      providers: [VersionDrawingsSelectionGridColumnDefinition],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: { dataField: 'name', width: '100%', allowSorting: true },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('Name calculateCellValue', () => {
    it(`should show first 250 characters if name exceeds 250 characters`, () => {
      const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);
      const langLengthText =
        'This is a free online calculator which counts the number of characters or letters in a text, useful for your tweets on Twitter, as well as a multitude of other applications This is a free online calculator which counts the number of characters or test';

      expect(definitions.name.calculateCellValue({ name: langLengthText })).not.toEqual(langLengthText);
    });

    it(`should show name if name not exceeds 250 characters`, () => {
      const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);

      expect(definitions.name.calculateCellValue({ name: 'Test' })).toEqual('Test');
    });

    it(`should check rowData have name property`, () => {
      const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);

      expect(definitions.name.calculateCellValue({ status: '' })).toBeUndefined();
    });

    it(`should show numberText with name if numberText exists`, () => {
      const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);

      expect(definitions.name.calculateCellValue({ name: 'Test', numberText: 'A123' })).toEqual('A123 - Test');
    });
  });

  describe('sortingMethod', () => {
    it('should return -1 when value1 is undefined', () => {
      // Arrange
      const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);
      // Act / Assert
      expect(definitions.sortingMethod(undefined, 'a2')).toBe(-1);
    });

    it('should return 0 when value1 and value2 are both undefined', () => {
      // Arrange
      const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);
      // Act / Assert
      expect(definitions.sortingMethod(undefined, undefined)).toBe(0);
    });

    it('should return 1 when value2 is undefined', () => {
      // Arrange
      const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);
      // Act / Assert
      expect(definitions.sortingMethod('a1', undefined)).toBe(1);
    });

    it('should return 0 when both values are equal', () => {
      // Arrange
      const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);
      // Act / Assert
      expect(definitions.sortingMethod('a1', 'a1')).toBe(0);
    });

    it('should return -1 when value1 comes before value2 in natural order', () => {
      // Arrange
      const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);
      // Act / Assert
      expect(definitions.sortingMethod('a1', 'a2')).toBe(-1);
    });

    it('should return 1 when value1 comes after value2 in natural order', () => {
      // Arrange
      const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);
      // Act / Assert
      expect(definitions.sortingMethod('a2', 'a1')).toBe(1);
    });

    it('should sort a10 after a9 in natural order', () => {
      // Arrange
      const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);
      // Act / Assert
      expect(definitions.sortingMethod('a9', 'a10')).toBe(-1);
    });
  });
});
