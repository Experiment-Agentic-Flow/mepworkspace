import { TestBed } from '@angular/core/testing';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { TakeoffAuditTrailGridNaElectricalConfig } from './takeoff-audit-trail-grid-na-electrical.config';
import { TakeoffAuditTrailGridNaMechanicalConfig } from './takeoff-audit-trail-grid-na-mechanical.config';
import { TakeoffAuditTrailGridSwissConfig } from './takeoff-audit-trail-grid-swiss.config';
import { TakeoffAuditTrailGridUkConfig } from './takeoff-audit-trail-grid-uk.config';
import { TakeoffAuditTrailGridConfigFactory } from './takeoff-audit-trail-grid-config-factory';
import { CatalogTranslated, OriginTranslated } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('TakeoffAuditTrailGridNaElectricalConfig', () => {
  const catalogNaMechanical: CatalogTranslated[] = [
    {
      key: 'BuildingData',
      translation: 'Trade Service',
    },
  ];
  const catalogNaElectrical: CatalogTranslated[] = [
    {
      key: 'TopazNaElectrical',
      translation: 'Trade Service',
    },
  ];
  const catalogUk: CatalogTranslated[] = [
    {
      key: 'Luckins',
      translation: 'Luckins',
    },
  ];
  const catalogSwiss: CatalogTranslated[] = [
    {
      key: 'LuckinsIGH',
      translation: 'IGH',
    },
  ];

  const origin: OriginTranslated[] = [
    {
      key: 'Manual',
      translation: 'Manual',
    },
    {
      key: '3D Model',
      translation: '3D Model'
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ TranslocoTestingModule ],
      providers: [
        TakeoffAuditTrailGridConfigFactory,
        {
          provide: TakeoffAuditTrailGridNaMechanicalConfig,
          useFactory: () => ({
            options: { currencySymbol: '$m' },
            getSourceFilterValues() {
              return catalogNaMechanical;
            },
          }),
        },
        {
          provide: TakeoffAuditTrailGridNaElectricalConfig,
          useFactory: () => ({
            options: { currencySymbol: '$e' },
            getSourceFilterValues() {
              return catalogNaElectrical;
            },
          }),
        },
        {
          provide: TakeoffAuditTrailGridUkConfig,
          useFactory: () => ({
            options: { currencySymbol: '£' },
            getSourceFilterValues() {
              return catalogUk;
            },
          }),
        },
        {
          provide: TakeoffAuditTrailGridSwissConfig,
          useFactory: () => ({
            options: { currencySymbol: 'CHF' },
            getSourceFilterValues() {
              return catalogSwiss;
            },
          }),
        },
        { 
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } }
        }
      ],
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

  it('should show the NA Mechanical source filter when NA Mechanical Content', () => {
    const gridConfigFactory = TestBed.inject(TakeoffAuditTrailGridConfigFactory);
    const result = gridConfigFactory.getSourceFilterValues(ContentViewType.NAMechanical);

    expect(result).toEqual(catalogNaMechanical);
  });

  it('should show the NA Electrical source filter when NA Electrical Content', () => {
    const gridConfigFactory = TestBed.inject(TakeoffAuditTrailGridConfigFactory);
    const result = gridConfigFactory.getSourceFilterValues(ContentViewType.NAElectrical);

    expect(result).toEqual(catalogNaElectrical);
  });

  it('should show the UK source filter when UK Content', () => {
    const gridConfigFactory = TestBed.inject(TakeoffAuditTrailGridConfigFactory);
    const result = gridConfigFactory.getSourceFilterValues(ContentViewType.UK);

    expect(result).toEqual(catalogUk);
  });

  it('should show the Swiss source filter when Swiss Content', () => {
    const gridConfigFactory = TestBed.inject(TakeoffAuditTrailGridConfigFactory);
    const result = gridConfigFactory.getSourceFilterValues(ContentViewType.Swiss);

    expect(result).toEqual(catalogSwiss);
  });

  it('should show the origin value', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = (text) => {
      if(text === 'origin.Manual') {
        return <any>'Manual';
      }
      return <any>'3D Model';
    };

    const gridConfigFactory = TestBed.inject(TakeoffAuditTrailGridConfigFactory);
    const result = gridConfigFactory.getOriginValues();

    expect(result).toEqual(origin);
  });
});

