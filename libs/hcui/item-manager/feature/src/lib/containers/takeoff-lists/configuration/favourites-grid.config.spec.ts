import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { FavouritesGridColumnDefinition } from './favourites-grid-column-definition';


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
        FavouritesGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

});
