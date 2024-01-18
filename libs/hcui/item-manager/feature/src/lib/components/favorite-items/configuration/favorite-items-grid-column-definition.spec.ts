import { TestBed } from '@angular/core/testing';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { FavoriteItemsGridColumnDefinition } from './favorite-items-grid-column-definition';

describe('FavouritesGridColumnDefinition', () => {
  let contentViewTypeSubject: BehaviorSubject<ContentViewType>;
  beforeEach(() => {
    contentViewTypeSubject = new BehaviorSubject<ContentViewType>(ContentViewType.NAElectrical);
    const stateService = MockService(StateService, {
      contentViewType$: contentViewTypeSubject.asObservable(),
    });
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
        FavoriteItemsGridColumnDefinition,
        {
          provide: StateService,
          useFactory: () => stateService,
        },
      ],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'catalogNumber',
        expected: { dataField: 'catalogNumber', cssClass: 'read-only-cell', minWidth: 100, width: '15%' },
      },
      {
        propertyName: 'itemDescription',
        expected: { dataField: 'description', cssClass: 'read-only-cell', minWidth: 100, width: '20%' },
      },
      {
        propertyName: 'size',
        expected: { dataField: 'size', alignment: 'left', cssClass: 'read-only-cell', minWidth: 100, width: '15%' },
      },
      {
        propertyName: 'itemType',
        expected: { dataField: 'itemType', cssClass: 'read-only-cell', minWidth: 100, width: '20%' },
      },
      {
        propertyName: 'manufacturer',
        expected: { dataField: 'manufacturer', cssClass: 'read-only-cell', minWidth: 100, width: '15%' },
      },
      {
        propertyName: 'itemSource',
        expected: { dataField: 'source', cssClass: 'read-only-cell', minWidth: 100, width: '15%' },
      },

      {
        propertyName: 'sortOrder',
        expected: { dataField: 'sortOrder', cssClass: 'read-only-cell', visible: false, sortOrder: 'asc' },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(FavoriteItemsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('Item Source calculateCellValue', () => {
    it(`should set the item source based on the rowsdata`, () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = (key) => {
        return <any>'Item Library';
      };

      const definitions = TestBed.inject(FavoriteItemsGridColumnDefinition);

      expect(definitions['itemSource'].calculateCellValue({ source: 'test' })).toEqual('Item Library');
    });

    it('should set source Luckins when the source is TopazComponent and content view type is UK', () => {
      contentViewTypeSubject.next(ContentViewType.UK);
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = (key) => {
        return <any>'Luckins';
      };
      const definitions = TestBed.inject(FavoriteItemsGridColumnDefinition);

      expect(definitions['itemSource'].calculateCellValue({ source: 'TopazComponent' })).toEqual('Luckins');
    });
  });
});
