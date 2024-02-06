import { TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ItemLibraryGridColumnDefinition } from './item-library-grid-column-definition';

describe('ItemLibraryGridColumnDefinition', () => {
  beforeEach(waitForAsync(() => {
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
        ItemLibraryGridColumnDefinition,
      ],
    });
  }));

  it('should create', () => {
    const subject = TestBed.inject(ItemLibraryGridColumnDefinition);
    expect(subject).toBeTruthy();
  });

  it('should provide columns with correct data fields', () => {
    const subject = TestBed.inject(ItemLibraryGridColumnDefinition);
    const columns = subject.getColumns();
    const expectedDataFields = [
      'itemProps.catalogNumber',
      'description',
      'itemProps.size',
      'itemProps.material',
      'itemProps.itemType',
      'itemProps.manufacturerName',
      'itemProps.price',
      'itemProps.priceUnit',
      'itemProps.labor',
      'itemProps.laborUnit',
      'itemProps.quantityIs'
    ];
    const actualDataFields = columns.map((c) => c.dataField);
    expect(actualDataFields).toEqual(expectedDataFields);
  });
});
