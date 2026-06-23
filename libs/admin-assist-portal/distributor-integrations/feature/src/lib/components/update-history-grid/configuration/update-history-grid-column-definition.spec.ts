import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { UpdateHistoryGridColumnDefinition } from './update-history-grid-column-definition';

describe('UpdateHistoryGridColumnDefinition', () => {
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
        UpdateHistoryGridColumnDefinition,
        provideTranslocoLocale(),
      ],
    });
  });

  describe('Grid columns', () => {
    const cases = [
      {
        propertyName: 'stage',
        expect: {
          dataField: 'transitionStatus',
          name: 'stage'
        },
      },
      {
        propertyName: 'status',
        expect: {
          dataField: 'integrationStatus',
          name: 'status',
        },
      },
      {
        propertyName: 'action',
        expect: {
          dataField: 'action',
          name: 'action',
        },
      },
      {
        propertyName: 'editedBy',
        expect: {
          dataField: 'actionBy',
          name: 'editedBy',
        },
      },
      {
        propertyName: 'date',
        expect: {
          dataField: 'actionDateTimeUtc',
          name: 'date',
        },
      }
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => 'caption' as any;

        const definitions = TestBed.inject(UpdateHistoryGridColumnDefinition);

        Object.keys(testData.expect).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expect[key]);
        });
      });
    });
  });
});