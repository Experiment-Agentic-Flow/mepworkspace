import { TestBed } from '@angular/core/testing';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FavouritesGridConfigFactory } from './favourites-grid-config-factory';
import { FavouritesGridNaElectricalConfig } from './favourites-grid-na-electrical.config';
import { FavouritesGridNaMechanicalConfig } from './favourites-grid-na-mechanical.config';
import { FavouritesGridSwissConfig } from './favourites-grid-swiss.config';
import { FavouritesGridUkConfig } from './favourites-grid-uk.config';

describe('FavouritesGridConfigFactory', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        FavouritesGridConfigFactory,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FavouritesGridNaMechanicalConfig, useFactory: () => ({ options: { currencySymbol: '$m' } }) },
        { provide: FavouritesGridNaElectricalConfig, useFactory: () => ({ options: { currencySymbol: '$e' } }) },
        { provide: FavouritesGridUkConfig, useFactory: () => ({ options: { currencySymbol: '£' } }) },
        { provide: FavouritesGridSwissConfig, useFactory: () => ({ options: { currencySymbol: 'CHF' } }) },
      ],
    });
  });

  it('should be created', () => {
    const gridConfigFactory = TestBed.inject(FavouritesGridConfigFactory);
    expect(gridConfigFactory).toBeTruthy();
  });

  it('should show the NA Mechanical grid config options when NA Mechanical Content', () => {
    const gridConfigFactory = TestBed.inject(FavouritesGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.NAMechanical)).toEqual(<any>{ currencySymbol: '$m' });
  });

  it('should show the NA Electrical grid config options when NA Electrical Content', () => {
    const gridConfigFactory = TestBed.inject(FavouritesGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.NAElectrical)).toEqual(<any>{ currencySymbol: '$e' });
  });

  it('should show the UK grid config options when UK Content', () => {
    const gridConfigFactory = TestBed.inject(FavouritesGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.UK)).toEqual(<any>{ currencySymbol: '£' });
  });

  it('should show the Swiss grid config options when Swiss Content', () => {
    const gridConfigFactory = TestBed.inject(FavouritesGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.Swiss)).toEqual(<any>{ currencySymbol: 'CHF' });
  });

  it('should not provide configuration if region does not exist', () => {
    const gridConfigFactory = TestBed.inject(FavouritesGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(undefined)).toBeFalsy();
  });
});
