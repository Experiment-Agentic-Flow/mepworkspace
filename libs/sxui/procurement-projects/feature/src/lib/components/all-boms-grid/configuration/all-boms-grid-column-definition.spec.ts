import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { AllBomsGridColumnDefinition } from './all-boms-grid-column-definition';

describe('AllBomsGridColumnDefinition', () => {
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
        TranslocoLocaleModule,
      ],
      providers: [AllBomsGridColumnDefinition, provideTranslocoLocale()],
    });
  });

  describe('Configure AllBoms grid columns', () => {
    const cases = [
      {
        propertyName: 'bomName',
        expected: {
          dataField: 'name',
          visible: true,
          dataType: 'string',
          allowFiltering: true,
          allowResizing: false,
        },
      },
      {
        propertyName: 'projectName',
        expected: {
          dataField: 'projectName',
          visible: true,
          dataType: 'string',
          allowFiltering: true,
          allowResizing: false,
        },
      },
      {
        propertyName: 'lastUpdatedDate',
        expected: {
          dataField: 'lastUpdatedDate',
          visible: true,
          dataType: 'date',
          allowFiltering: true,
          allowResizing: false,
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => 'caption' as any;

        const definitions = TestBed.inject(AllBomsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
