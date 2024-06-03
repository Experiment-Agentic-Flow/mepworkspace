import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';

import { VersionDrawingsSelectionGridColumnDefinition } from './version-drawings-selection-grid-column-definition';
import { featureScopeName } from '../../../../transloco.scope';

describe('DrawingsSelectionGridColumnDefinition', () => {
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
        VersionDrawingsSelectionGridColumnDefinition,
      ],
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
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
