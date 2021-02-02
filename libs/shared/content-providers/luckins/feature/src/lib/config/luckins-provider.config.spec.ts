import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { LuckinsSearchProvider } from '../adapters/luckins-search-provider.adapter';
import { LuckinsProviderConfig } from './luckins-provider.config';
import { of } from 'rxjs';
import { scopeNameUK } from '../transloco.scope';

describe('LuckinsProviderConfig', () => {

  beforeEach(() => {
    const mockLuckinsSearchProvider = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeNameUK } }),
      translate(item) { return item; }
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        LuckinsProviderConfig,
        { provide: LuckinsSearchProvider, useFactory: () => mockLuckinsSearchProvider }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(LuckinsProviderConfig);

    expect(subject).toBeDefined();
  });

  it('should configure the content provider name', () => {
    const subject = TestBed.inject(LuckinsProviderConfig) as LuckinsProviderConfig;

    expect(subject.providerName).toBeDefined();
  });

  it('should configure the content provider key', () => {
    const subject = TestBed.inject(LuckinsProviderConfig) as LuckinsProviderConfig;

    expect(subject.providerKey).toBeDefined();
  });

  it('should configure the content search adapter', () => {
    const mockAdapter = TestBed.inject(LuckinsSearchProvider);
    const subject = TestBed.inject(LuckinsProviderConfig) as LuckinsProviderConfig;

    expect(subject.searchAdapter).toBe(mockAdapter);
  });

  describe('Results Component Configuration', () => {
    it('should display the Catalogue Number column', () => {
      const subject = TestBed.inject(LuckinsProviderConfig) as LuckinsProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'catalogueNumber',
          caption: 'luckinsProvider.catalogueNumber'
        }]
      ));
    });

    it('should display the Description column', () => {
      const subject = TestBed.inject(LuckinsProviderConfig) as LuckinsProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'description',
          caption: 'luckinsProvider.description'
        }]
      ));
    });

    it('should display the Size column', () => {
      const subject = TestBed.inject(LuckinsProviderConfig) as LuckinsProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'size',
          caption: 'luckinsProvider.size'
        }]
      ));
    });

    it('should display the Material column', () => {
      const subject = TestBed.inject(LuckinsProviderConfig) as LuckinsProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'finish',
          caption: 'luckinsProvider.material'
        }]
      ));
    });

    it('should display the Price column', () => {
      const subject = TestBed.inject(LuckinsProviderConfig) as LuckinsProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'price',
          caption: 'luckinsProvider.price',
          cellTextAlign: 'right'
        }]
      ));
    });

    it('should display the Price Per column', () => {
      const subject = TestBed.inject(LuckinsProviderConfig) as LuckinsProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'per',
          caption: 'luckinsProvider.pricePer'
        }]
      ));
    });
  });
});
