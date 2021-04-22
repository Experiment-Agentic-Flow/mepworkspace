import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { FavouritesGridColumnDefinition } from './favourites-grid-column-definition';
import { FavouritesGridUkConfig } from './favourites-grid-uk.config';

describe('FavouritesGridUkConfig', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };

    const stateServiceStub = <any>{
      currencySymbol$: of(),
    };

    TestBed.configureTestingModule({
      providers: [
        FavouritesGridUkConfig,
        FavouritesGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to CustomItem grid for Uk', () => {
    const stateService = TestBed.inject(StateService);
    stateService.currencySymbol$ = of('£');

    const config = TestBed.inject(FavouritesGridUkConfig);
    expect(config.options.currencySymbol).toEqual('£');
  });

  it('should provide the right columns to CustomItem grid for Uk', () => {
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
    const config = TestBed.inject(FavouritesGridUkConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
