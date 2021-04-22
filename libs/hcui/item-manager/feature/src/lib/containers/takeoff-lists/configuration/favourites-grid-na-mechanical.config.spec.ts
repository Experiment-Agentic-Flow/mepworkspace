import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { FavouritesGridColumnDefinition } from './favourites-grid-column-definition';
import { FavouritesGridNaMechanicalConfig } from './favourites-grid-na-mechanical.config';

describe('FavouritesGridNaMechanicalConfig', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };

    const stateServiceStub = <any>{
      currencySymbol$: of(),
    };

    TestBed.configureTestingModule({
      providers: [
        FavouritesGridNaMechanicalConfig,
        FavouritesGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to CustomItem grid for NA Mechanical', () => {
    const stateService = TestBed.inject(StateService);
    stateService.currencySymbol$ = of('$m');

    const config = TestBed.inject(FavouritesGridNaMechanicalConfig);
    expect(config.options.currencySymbol).toEqual('$m');
  });

  it('should provide the right columns to CustomItem grid for NA Mechanical', () => {
    const dataFields = [
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'material',
      'itemType',
      'manufacturer',
      'unitPrice',
      'labor',
      'priceLaborUnit',
    ];
    const config = TestBed.inject(FavouritesGridNaMechanicalConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
