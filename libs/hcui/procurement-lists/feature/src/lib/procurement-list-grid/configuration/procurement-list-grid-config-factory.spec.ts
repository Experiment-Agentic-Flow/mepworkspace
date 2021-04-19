import { ProcurementListGridConfigFactory } from './procurement-list-grid-config-factory';
import { TestBed } from '@angular/core/testing';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ProcurementListGridUniversalConfig } from './procurement-list-grid-universal.config';

describe('ProcurementListGridConfigFactory', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProcurementListGridConfigFactory,
        { provide: ProcurementListGridUniversalConfig, useFactory: () => ({ options: { currencySymbol: '$m' } }) },
      ],
    });
  });

  it('should show the universal grid config options when NA Mechanical Content', () => {
    const gridConfigFactory = TestBed.inject(ProcurementListGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.NAMechanical)).toEqual(<any>{ currencySymbol: '$m' });
  });

  it('should show the universal grid config options when NA Electrical Content', () => {
    const gridConfigFactory = TestBed.inject(ProcurementListGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.NAElectrical)).toEqual(<any>{ currencySymbol: '$m' });
  });

  it('should show the universal grid config options when UK Content', () => {
    const gridConfigFactory = TestBed.inject(ProcurementListGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.UK)).toEqual(<any>{ currencySymbol: '$m' });
  });

  it('should show the universal grid config options when Swiss Content', () => {
    const gridConfigFactory = TestBed.inject(ProcurementListGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.Swiss)).toEqual(<any>{ currencySymbol: '$m' });
  });
});
