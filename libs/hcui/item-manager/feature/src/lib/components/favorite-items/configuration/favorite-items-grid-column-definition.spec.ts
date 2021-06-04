import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { FavoriteItemsGridColumnDefinition } from './favorite-items-grid-column-definition';

describe('FavouritesGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [FavoriteItemsGridColumnDefinition],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {propertyName: 'itemDescription',  expected: { dataField: 'description', cssClass: 'read-only-cell', minWidth: 100,width: "20%"  } },
      {propertyName: 'manufacturer', expected: { dataField: 'manufacturer', cssClass: 'read-only-cell', minWidth: 100,width: "20%"  }},
      {propertyName: 'catalogNumber', expected: { dataField: 'catalogNumber',  cssClass: 'read-only-cell', minWidth: 100,width: "20%"  }},
      {propertyName: 'size', expected: { dataField: 'size', alignment: 'left', cssClass: 'read-only-cell', minWidth: 100,width: "20%"  }},
      {propertyName: 'itemType', expected: { dataField: 'itemType',  cssClass: 'read-only-cell', minWidth: 100,width: "20%"  }},
      {propertyName: 'sortOrder',  expected: { dataField: 'sortOrder',  cssClass: 'read-only-cell', visible: false, sortOrder: 'asc' } },   
    
    ];
    cases.forEach(testData => {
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
});
