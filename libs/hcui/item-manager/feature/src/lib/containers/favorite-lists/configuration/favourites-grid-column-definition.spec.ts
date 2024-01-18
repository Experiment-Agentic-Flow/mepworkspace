import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { FavouritesGridColumnDefinition } from './favourites-grid-column-definition';
import { FavoritesNameCellTemplateComponent } from '../templates/favorites-name-cell-template.component';

describe('FavouritesGridColumnDefinition', () => {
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
      providers: [FavouritesGridColumnDefinition],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          alignment: 'left',
          cssClass: 'read-only-cell',
          minWidth: 100,
          width: '50%',
          customCellTemplate: {
            templateName: 'favoritesNameCellTemplate',
            component: FavoritesNameCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'industry',
        expected: { dataField: 'industry', alignment: 'left', cssClass: 'read-only-cell', minWidth: 100, width: '50%' },
      },
      {
        propertyName: 'createdBy',
        expected: {
          dataField: 'createdBy',
          alignment: 'left',
          cssClass: 'read-only-cell',
          minWidth: 100,
          width: '25%',
        },
      },
      {
        propertyName: 'lastModified',
        expected: {
          dataField: 'lastModified',
          alignment: 'left',
          cssClass: 'read-only-cell',
          minWidth: 100,
          width: '25%',
          dataType: 'date',
          format: 'shortDate',
        },
      },
      {
        propertyName: 'sortOrder',
        expected: {
          dataField: 'sortOrder',
          alignment: 'left',
          cssClass: 'read-only-cell',
          visible: false,
          sortOrder: 'asc',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(FavouritesGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
