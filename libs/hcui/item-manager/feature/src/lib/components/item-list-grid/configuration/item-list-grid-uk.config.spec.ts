import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { ItemListGridColumnDefinition } from './item-list-grid-column-definition';
import { ItemListGridUkConfig } from './item-list-grid-uk.config';

describe('ItemListGridUkConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        ItemListGridUkConfig,
        ItemListGridColumnDefinition,
        { provide: StateService, useValue: () => {} },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    });
  });


  it('should provide the right columns to item list grid for Uk Electrical', () => {
    const dataFields = [
      'catalogNumber',
      'description',
      'sizeString',
      'material',
      'itemType',
      'manufacturer',
      'price',
      'labor',
      'pricePer',
      'quantityIs'
    ];
    const config = TestBed.inject(ItemListGridUkConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
