import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { ItemListGridColumnDefinition } from './item-list-grid-column-definition';
import { ItemListGridNaElectricalConfig } from './item-list-grid-na-electrical.config';

describe('ItemListGridNaElectricalConfig', () => {
  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        ItemListGridNaElectricalConfig,
        ItemListGridColumnDefinition,
        { provide: StateService, useValue: () => {} },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    });
  });

  it('should provide the right columns to item list grid for NA Electrical', () => {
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
    const config = TestBed.inject(ItemListGridNaElectricalConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
