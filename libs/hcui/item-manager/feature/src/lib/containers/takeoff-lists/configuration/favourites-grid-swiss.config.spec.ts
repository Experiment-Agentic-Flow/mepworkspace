import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { FavouritesGridColumnDefinition } from './favourites-grid-column-definition';
import { FavouritesGridSwissConfig } from './favourites-grid-swiss.config';

describe('FavouritesGridSwissConfig', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };

    const stateServiceStub = <any>{
      currencySymbol$: of(),
    };

    TestBed.configureTestingModule({
      providers: [
        FavouritesGridSwissConfig,
        FavouritesGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to CustomItem grid for Swiss', () => {
    const stateService = TestBed.inject(StateService);
    stateService.currencySymbol$ = of('CHF');

    const config = TestBed.inject(FavouritesGridSwissConfig);
    expect(config.options.currencySymbol).toEqual('CHF');
  });

  it('should provide the right columns to CustomItem grid for Swiss', () => {
    const dataFields = ['catalogNumber', 'itemDescription', 'manufacturer', 'unitPrice', 'labor', 'priceLaborUnit'];
    const config = TestBed.inject(FavouritesGridSwissConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
