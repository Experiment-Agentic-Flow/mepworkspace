import { TestBed } from '@angular/core/testing';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ItemListGridNaElectricalConfig } from './item-list-grid-na-electrical.config';
import { ItemListGridNaMechanicalConfig } from './item-list-grid-na-mechanical.config';
import { ItemListGridSwissConfig } from './item-list-grid-swiss.config';
import { ItemListGridUkConfig } from './item-list-grid-uk.config';
import { ItemListGridConfigFactory } from './item-list-grid-config-factory';

describe('ItemListGridConfigFactory', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ItemListGridConfigFactory,
        { provide: ItemListGridNaMechanicalConfig, useFactory: () => ({ options: { currencySymbol: '$m' } }) },
        { provide: ItemListGridNaElectricalConfig, useFactory: () => ({ options: { currencySymbol: '$e' } }) },
        { provide: ItemListGridUkConfig, useFactory: () => ({ options: { currencySymbol: '£' } }) },
        { provide: ItemListGridSwissConfig, useFactory: () => ({ options: { currencySymbol: 'CHF' } }) }
      ]
    });
  });

  it('should show the NA Mechanical grid config options when NA Mechanical Content', () => {
    const gridConfigFactory = TestBed.inject(ItemListGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.NAMechanical)).toEqual(<any>{ currencySymbol: '$m' });
  });

  it('should show the NA Electrial grid config options when NA Electrical Content', () => {
    const gridConfigFactory = TestBed.inject(ItemListGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.NAElectrical)).toEqual(<any>{ currencySymbol: '$e' });
  });

  it('should show the UK grid config options when UK Content', () => {
    const gridConfigFactory = TestBed.inject(ItemListGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.UK)).toEqual(<any>{ currencySymbol: '£' });
  });

  it('should show the Swiss grid config options when Swiss Content', () => {
    const gridConfigFactory = TestBed.inject(ItemListGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.Swiss)).toEqual(<any>{ currencySymbol: 'CHF' });
  });
});
