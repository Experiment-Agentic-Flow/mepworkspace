import { TestBed } from '@angular/core/testing';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { of } from 'rxjs';
import { TakeoffAuditTrailGridNaElectricalConfig } from './takeoff-audit-trail-grid-na-electrical.config';
import { TakeoffAuditTrailGridNaMechanicalConfig } from './takeoff-audit-trail-grid-na-mechanical.config';
import { TakeoffAuditTrailGridSwissConfig } from './takeoff-audit-trail-grid-swiss.config';
import { TakeoffAuditTrailGridUkConfig } from './takeoff-audit-trail-grid-uk.config';
import { TakeoffAuditTrailGridConfigFactory } from './takeoff-audit-trail-grid-config-factory';

describe('TakeoffAuditTrailGridNaElectricalConfig', () => {
  beforeEach(() => {
    const stateServiceStub = <any>{
      currencySymbol$: of('$e')
    };
    TestBed.configureTestingModule({
      providers: [
        TakeoffAuditTrailGridConfigFactory,
        { provide: TakeoffAuditTrailGridNaMechanicalConfig, useFactory: () => ({ options: { currencySymbol: '$m' } }) },
        { provide: TakeoffAuditTrailGridNaElectricalConfig, useFactory: () => ({ options: { currencySymbol: '$e' } }) },
        { provide: TakeoffAuditTrailGridUkConfig, useFactory: () => ({ options: { currencySymbol: '£' } }) },
        { provide: TakeoffAuditTrailGridSwissConfig, useFactory: () => ({ options: { currencySymbol: 'CHF' } }) }
      ]
    });
  });

  it('should show the NA Mechanical grid config options when NA Mechanical Content', () => {
    const gridConfigFactory = TestBed.inject(TakeoffAuditTrailGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.NAMechanical)).toEqual(<any>{ currencySymbol: '$m' });
  });

  it('should show the NA Electrial grid config options when NA Electrical Content', () => {
    const gridConfigFactory = TestBed.inject(TakeoffAuditTrailGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.NAElectrical)).toEqual(<any>{ currencySymbol: '$e' });
  });

  it('should show the UK grid config options when UK Content', () => {
    const gridConfigFactory = TestBed.inject(TakeoffAuditTrailGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.UK)).toEqual(<any>{ currencySymbol: '£' });
  });

  it('should show the Swiss grid config options when Swiss Content', () => {
    const gridConfigFactory = TestBed.inject(TakeoffAuditTrailGridConfigFactory);
    expect(gridConfigFactory.getGridOptions(ContentViewType.Swiss)).toEqual(<any>{ currencySymbol: 'CHF' });
  });
});
