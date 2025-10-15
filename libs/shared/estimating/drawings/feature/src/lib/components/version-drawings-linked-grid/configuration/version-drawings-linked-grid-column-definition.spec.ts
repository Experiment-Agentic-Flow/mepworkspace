import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { Drawing } from 'libs/shared/estimating/drawings/model/src/lib/models/drawing-model';
import { LinkedDrawingItem } from 'libs/shared/estimating/drawings/model/src/lib/models/linked-drawing-item';
import { VersionDrawingsLinkedGridColumnDefinition } from './version-drawings-linked-grid-column-definition';

describe('DrawingsLinkedGridColumnDefinition', () => {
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
      providers: [VersionDrawingsLinkedGridColumnDefinition],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'linkedNames',
        expected: { dataField: 'drawingNamesTooltip', width: '85%' },
      },
      {
        propertyName: 'unlink',
        expected: { dataField: 'showUnlinkButton', width: '15%' },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(VersionDrawingsLinkedGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('Name calculateCellValue', () => {
    it(`should show first 250 characters if name exceeds 250 characters`, () => {
      const definitions = TestBed.inject(VersionDrawingsLinkedGridColumnDefinition);
      const langLengthText =
        'This is a free online calculator which counts the number of characters or letters in a text, useful for your tweets on Twitter, as well as a multitude of other applications This is a free online calculator which counts the number of characters or test';

      expect(
        definitions.linkedNames.calculateCellValue({
          currentDrawing: { name: langLengthText } as Drawing,
        } as LinkedDrawingItem)
      ).not.toEqual(langLengthText);
    });

    it(`should show name if name not exceeds 250 characters`, () => {
      const definitions = TestBed.inject(VersionDrawingsLinkedGridColumnDefinition);

      expect(
        definitions.linkedNames.calculateCellValue({
          currentDrawing: { name: 'Test' } as Drawing,
        } as LinkedDrawingItem)
      ).toEqual('Test');
    });

    it(`should check rowData have name property`, () => {
      const definitions = TestBed.inject(VersionDrawingsLinkedGridColumnDefinition);

      expect(
        definitions.linkedNames.calculateCellValue({
          currentDrawing: { id: '' } as Drawing,
        } as LinkedDrawingItem)
      ).toBeUndefined();
    });

    it(`should show numberText with name if numberText exists`, () => {
      const definitions = TestBed.inject(VersionDrawingsLinkedGridColumnDefinition);

      expect(
        definitions.linkedNames.calculateCellValue({
          currentDrawing: { name: 'Test', numberText: 'A123' } as Drawing,
        } as LinkedDrawingItem)
      ).toEqual('A123 - Test');
    });
  });
});
