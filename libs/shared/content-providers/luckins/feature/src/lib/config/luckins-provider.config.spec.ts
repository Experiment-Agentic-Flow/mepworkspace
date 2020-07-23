import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { LuckinsSearchProvider } from '../adapters/luckins-search-provider.adapter';
import { LuckinsProviderConfig } from './luckins-provider.config';
import { of } from 'rxjs';

describe('LuckinsProviderConfig', () => {

  beforeEach(() => {
    const mockLuckinsSearchProvider = {};

    const translocoServiceStub: TranslocoService = <any>{
      translateObject() { return {}; },
      translate(item) { return item; },
      getActiveLang() { return ''; },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false
      },
      langChanges$: of()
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
    const subject = TestBed.get(LuckinsProviderConfig);

    expect(subject).toBeDefined();
  });

  it('should configure the content name', () => {
    const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;

    expect(subject.providerName).toBeDefined();
  });

  it('should configure the content search provider', () => {
    const mockAdapter = TestBed.get(LuckinsSearchProvider);
    const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;

    expect(subject.searchProvider).toBe(mockAdapter);
  });

  describe('Results Component Configuration', () => {
    it('should display the Catalogue Number column', () => {
      const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'catalogueNumber',
          caption: 'luckinsProvider.catalogueNumber'
        }]
      ));
    });

    it('should display the Description column', () => {
      const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'description',
          caption: 'luckinsProvider.description'
        }]
      ));
    });

    it('should display the Size column', () => {
      const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'size',
          caption: 'luckinsProvider.size'
        }]
      ));
    });

    it('should display the Finish column', () => {
      const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'finish',
          caption: 'luckinsProvider.finish'
        }]
      ));
    });

    it('should display the Price column', () => {
      const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'price',
          caption: 'luckinsProvider.price',
          cellTextAlign: 'right'
        }]
      ));
    });

    it('should display the Price Per column', () => {
      const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'per',
          caption: 'luckinsProvider.pricePer'
        }]
      ));
    });
  });
});
