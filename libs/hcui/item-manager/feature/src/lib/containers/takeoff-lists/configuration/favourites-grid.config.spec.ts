import { TestBed } from '@angular/core/testing';
import { createGridOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { FavouritesGridColumnDefinition } from './favourites-grid-column-definition';
import { FavouritesGridConfig } from './Favourites-grid.config';


describe('FavouritesGridNaElectricalConfig', () => {

  beforeEach(() => {
    const columnDefinitionsStub = {
      translate() {},
    };
   
    TestBed.configureTestingModule({
      providers: [        
        FavouritesGridConfig,
        { provide: FavouritesGridColumnDefinition, useFactory: () => columnDefinitionsStub }       
      ],
    });

   it('should be created', () => {
    const favouritesGridConfig = TestBed.inject(FavouritesGridConfig);
    expect(favouritesGridConfig).toBeTruthy();
    });

  });

});
