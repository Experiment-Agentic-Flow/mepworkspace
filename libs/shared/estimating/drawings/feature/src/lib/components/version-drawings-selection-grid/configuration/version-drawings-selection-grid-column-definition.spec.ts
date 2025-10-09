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
        expected: { dataField: 'name', width: '100%' },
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
});
