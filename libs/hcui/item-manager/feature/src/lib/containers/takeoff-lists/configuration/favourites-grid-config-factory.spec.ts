import { TestBed } from '@angular/core/testing';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FavouritesGridConfigFactory } from './favourites-grid-config-factory';
import { FavouritesGridConfig } from './Favourites-grid.config';


describe('FavouritesGridConfigFactory', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        FavouritesGridConfigFactory,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FavouritesGridConfig, useFactory: () => ({ options: {  } }) },       
      ],
    });
  });

  it('should be created', () => {
    const gridConfigFactory = TestBed.inject(FavouritesGridConfigFactory);
    expect(gridConfigFactory).toBeTruthy();
  });

  
  
});
