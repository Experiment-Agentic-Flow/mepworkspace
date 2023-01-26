import { TestBed } from '@angular/core/testing';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { CustomItemGridConfigFactory } from './custom-item-grid-config-factory';
import { CustomItemGridNaElectricalConfig } from './custom-item-grid-na-electrical.config';
import { CustomItemGridNaMechanicalConfig } from './custom-item-grid-na-mechanical.config';
import { CustomItemGridSwissConfig } from './custom-item-grid-swiss.config';
import { CustomItemGridUkConfig } from './custom-item-grid-uk.config';

describe('CustomItemGridConfigFactory', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        CustomItemGridConfigFactory,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CustomItemGridNaMechanicalConfig, useFactory: () => ({ options: { currencySymbol: '$m' } }) },
        { provide: CustomItemGridNaElectricalConfig, useFactory: () => ({ options: { currencySymbol: '$e' } }) },
        { provide: CustomItemGridUkConfig, useFactory: () => ({ options: { currencySymbol: '£' } }) },
        { provide: CustomItemGridSwissConfig, useFactory: () => ({ options: { currencySymbol: 'CHF' } }) },
      ],
    });
  });

  it('should be created', () => {
    const gridConfigFactory = TestBed.inject(CustomItemGridConfigFactory);
    expect(gridConfigFactory).toBeTruthy();
  });

  it('should show the NA Mechanical grid config options when NA Mechanical Content', () => {
    const gridConfigFactory = TestBed.inject(CustomItemGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.NAMechanical)).toEqual(<any>{ currencySymbol: '$m' });
  });

  it('should show the NA Electrical grid config options when NA Electrical Content', () => {
    const gridConfigFactory = TestBed.inject(CustomItemGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.NAElectrical)).toEqual(<any>{ currencySymbol: '$e' });
  });

  it('should show the UK grid config options when UK Content', () => {
    const gridConfigFactory = TestBed.inject(CustomItemGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.UK)).toEqual(<any>{ currencySymbol: '£' });
  });

  it('should show the Swiss grid config options when Swiss Content', () => {
    const gridConfigFactory = TestBed.inject(CustomItemGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.Swiss)).toEqual(<any>{ currencySymbol: 'CHF' });
  });

  it('should not provide configuration if region does not exist', () => {
    const gridConfigFactory = TestBed.inject(CustomItemGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(undefined)).toBeFalsy();
  });
});
