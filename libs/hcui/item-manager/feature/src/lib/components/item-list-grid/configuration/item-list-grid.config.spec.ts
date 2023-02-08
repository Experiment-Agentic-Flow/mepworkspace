import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ItemListGridColumnDefinition } from './item-list-grid-column-definition';
import { ItemListGridConfig } from './item-list-grid.config';

describe('ItemListGridConfig', () => {
  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      providers: [
        ItemListGridConfig,
        ItemListGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should provide the right columns to item list grid', () => {
    const dataFields = [
      'catalogNumber',
      'description',
      'sizeString',
      'material',
      'itemType',
      'manufacturer',
      'price',
      'labor',
      'priceQuantity',
      'laborQuantity',
      'quantityIs',
    ];
    const config = TestBed.inject(ItemListGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
