import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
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
          }
        }),
      ],
      providers: [
        VersionDrawingsLinkedGridColumnDefinition,
      ],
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
});
