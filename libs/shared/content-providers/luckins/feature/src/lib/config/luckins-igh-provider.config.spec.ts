import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { LuckinsIghSearchProvider } from '../adapters/luckins-igh-search-provider.adapter';
import { LuckinsIghProviderConfig } from './luckins-igh-provider.config';
import { of } from 'rxjs';
import { scopeNameSwiss } from '../transloco.scope';

describe('LuckinsIghProviderConfig', () => {

  beforeEach(() => {
    const mockLuckinsIghSearchProvider = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeNameSwiss } }),
      translate(item) { return item; }
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        LuckinsIghProviderConfig,
        { provide: LuckinsIghSearchProvider, useFactory: () => mockLuckinsIghSearchProvider }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(LuckinsIghProviderConfig);

    expect(subject).toBeDefined();
  });

  it('should configure the content provider name', () => {
    const subject = TestBed.inject(LuckinsIghProviderConfig) as LuckinsIghProviderConfig;

    expect(subject.providerName).toBeDefined();
  });

  it('should configure the content provider key', () => {
    const subject = TestBed.inject(LuckinsIghProviderConfig) as LuckinsIghProviderConfig;

    expect(subject.providerName).toBeDefined();
  });

  it('should configure the content search adapter', () => {
    const mockAdapter = TestBed.inject(LuckinsIghSearchProvider);
    const subject = TestBed.inject(LuckinsIghProviderConfig) as LuckinsIghProviderConfig;

    expect(subject.searchAdapter).toBe(mockAdapter);
  });

  describe('Results Component Configuration', () => {
    it('should display the Catalogue Number column', () => {
      const subject = TestBed.inject(LuckinsIghProviderConfig) as LuckinsIghProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'catalogueNumber',
          caption: 'luckinsIghProvider.catalogueNumber'
        }]
      ));
    });

    it('should display the Description column', () => {
      const subject = TestBed.inject(LuckinsIghProviderConfig) as LuckinsIghProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'description',
          caption: 'luckinsIghProvider.description'
        }]
      ));
    });

    it('should display the Material column', () => {
      const subject = TestBed.inject(LuckinsIghProviderConfig) as LuckinsIghProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'finish',
          caption: 'luckinsIghProvider.material'
        }]
      ));
    });

    it('should display the Manufacturer column', () => {
      const subject = TestBed.inject(LuckinsIghProviderConfig) as LuckinsIghProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'manufacturer',
          caption: 'luckinsIghProvider.manufacturer'
        }]
      ));
    });

    it('should display the Price column', () => {
      const subject = TestBed.inject(LuckinsIghProviderConfig) as LuckinsIghProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'price',
          caption: 'luckinsIghProvider.price',
          cellTextAlign: 'right'
        }]
      ));
    });

    it('should display the Price Per column', () => {
      const subject = TestBed.inject(LuckinsIghProviderConfig) as LuckinsIghProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'per',
          caption: 'luckinsIghProvider.pricePer'
        }]
      ));
    });
  });
});
