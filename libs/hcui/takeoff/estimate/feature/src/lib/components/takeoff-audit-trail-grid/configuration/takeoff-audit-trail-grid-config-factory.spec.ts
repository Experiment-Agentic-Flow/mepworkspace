import { TestBed } from '@angular/core/testing';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { TakeoffAuditTrailGridNaElectricalConfig } from './takeoff-audit-trail-grid-na-electrical.config';
import { TakeoffAuditTrailGridNaMechanicalConfig } from './takeoff-audit-trail-grid-na-mechanical.config';
import { TakeoffAuditTrailGridUkConfig } from './takeoff-audit-trail-grid-uk.config';
import { TakeoffAuditTrailGridConfigFactory } from './takeoff-audit-trail-grid-config-factory';
import { CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('TakeoffAuditTrailGridConfig', () => {
  const featureFlagsApi = MockService(FeatureFlagsApi,{
    getFlagStatus: () => signal(false),
  });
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

  const estimatesApiStub = {
    get selectedEstimate$() {
      return of();
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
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
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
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
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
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

  [
    {
      isModelBased: true,
      isAutomaticFittingsEnabled: true,
      expectedResult: [
        {
          key: 'Automatic',
          translation: 'Automatic',
        },
        {
          key: 'Manual',
          translation: 'Manual',
        },
        {
          key: '3D Model',
          translation: 'Model3D',
        },
      ],
    },
    {
      isModelBased: true,
      isAutomaticFittingsEnabled: false,
      expectedResult: [
        {
          key: 'Manual',
          translation: 'Manual',
        },
        {
          key: '3D Model',
          translation: 'Model3D',
        },
      ],
    },
    {
      isModelBased: false,
      isAutomaticFittingsEnabled: true,
      expectedResult: [
        {
          key: 'Automatic',
          translation: 'Automatic',
        },
        {
          key: 'Manual',
          translation: 'Manual',
        },
      ],
    },
    {
      isModelBased: false,
      isAutomaticFittingsEnabled: false,
      expectedResult: [
        {
          key: 'Manual',
          translation: 'Manual',
        },
      ],
    },
  ].forEach((testCase) => {
    it('should show the origin value in the alphabetical order', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = (text) => {
        if (text === 'origin.Manual') {
          return <any>'Manual';
        }
        if (text === 'origin.Model3D') {
          return <any>'Model3D';
        }
        if (text === 'origin.Automatic') {
          return <any>'Automatic';
        }
      };
      const estimatesApiStub: EstimatesApi = TestBed.inject(EstimatesApi);
      const estimate = {
        isModelBased: testCase.isModelBased,
      };
      jest.spyOn(estimatesApiStub, 'selectedEstimate$', 'get').mockReturnValue(of(estimate as HcuiEstimate));
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(testCase.isAutomaticFittingsEnabled));

      const gridConfigFactory = TestBed.inject(TakeoffAuditTrailGridConfigFactory);
      const result = gridConfigFactory.getOriginValues();

      expect(result).toEqual(testCase.expectedResult);
    });
  });
});
