import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { FavouritesGridColumnDefinition } from './favourites-grid-column-definition';
import { FavouritesGridNaElectricalConfig } from './favourites-grid-na-electrical.config';

describe('FavouritesGridNaElectricalConfig', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };

    const stateServiceStub = <any>{
      currencySymbol$: of(),
    };

    TestBed.configureTestingModule({
      providers: [
        FavouritesGridNaElectricalConfig,
        FavouritesGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to CustomItem grid for NA Electrical', () => {
    const stateService = TestBed.inject(StateService);
    stateService.currencySymbol$ = of('$e');

    const config = TestBed.inject(FavouritesGridNaElectricalConfig);
    expect(config.options.currencySymbol).toEqual('$e');
  });

  it('should provide the right columns to CustomItem grid for NA Electrical', () => {
    const dataFields = [
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'itemType',
      'manufacturer',
      'unitPrice',
      'labor',
      'priceLaborUnit',
    ];
    const config = TestBed.inject(FavouritesGridNaElectricalConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
