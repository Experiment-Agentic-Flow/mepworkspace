import { TestBed } from '@angular/core/testing';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { of } from 'rxjs';
import { SummaryGridNaElectricalConfig } from '../summary-grid-na-electrical.config';
import { SummaryGridNaMechanicalConfig } from '../summary-grid-na-mechanical.config';
import { SummaryGridSwissConfig } from '../summary-grid-swiss.config';
import { SummaryGridUkConfig } from '../summary-grid-uk.config';
import { SummaryGridConfigFactory } from './summary-grid-config-factory';

describe('SummaryGridNaElectricalConfig', () => {
  beforeEach(() => {
    const stateServiceStub = <any>{
      currencySymbol$: of('$e')
    };
    TestBed.configureTestingModule({
      providers: [
        SummaryGridConfigFactory,
        { provide: SummaryGridNaMechanicalConfig, useFactory: () => ({ options: { currencySymbol: '$m' } }) },
        { provide: SummaryGridNaElectricalConfig, useFactory: () => ({ options: { currencySymbol: '$e' } }) },
        { provide: SummaryGridUkConfig, useFactory: () => ({ options: { currencySymbol: '£' } }) },
        { provide: SummaryGridSwissConfig, useFactory: () => ({ options: { currencySymbol: 'CHF' } }) }
      ]
    });
  });

  it('should show the NA Mechanical grid config options when NA Mechanical Content', () => {
    const gridConfigFactory = TestBed.inject(SummaryGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.NAMechanical)).toEqual(<any>{ currencySymbol: '$m' });
  });

  it('should show the NA Electrial grid config options when NA Electrical Content', () => {
    const gridConfigFactory = TestBed.inject(SummaryGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.NAElectrical)).toEqual(<any>{ currencySymbol: '$e' });
  });

  it('should show the UK grid config options when UK Content', () => {
    const gridConfigFactory = TestBed.inject(SummaryGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.UK)).toEqual(<any>{ currencySymbol: '£' });
  });

  it('should show the Swiss grid config options when Swiss Content', () => {
    const gridConfigFactory = TestBed.inject(SummaryGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.Swiss)).toEqual(<any>{ currencySymbol: 'CHF' });
  });
});
