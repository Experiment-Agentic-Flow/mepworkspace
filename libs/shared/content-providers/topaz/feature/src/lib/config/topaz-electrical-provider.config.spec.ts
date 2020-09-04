import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TopazElectricalProviderConfig } from './topaz-electrical-provider.config';
import { TopazSearchProvider } from '../adapters/topaz-search-provider.adapter';

describe('TopazElectricalProviderConfig', () => {

  beforeEach(() => {
    const topazSearchProviderStub = {};

    const translocoServiceStub: TranslocoService = <any>{
      translate(item) { return item; }
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        TopazElectricalProviderConfig,
        { provide: TopazSearchProvider, useFactory: () => topazSearchProviderStub }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.get(TopazElectricalProviderConfig);

    expect(subject).toBeDefined();
  });

  it('should configure the content name', () => {
    const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

    expect(subject.providerName).toEqual('Topaz Electrical');
  });

  it('should configure the content search provider', () => {
    const mockSearchProvider = TestBed.get(TopazSearchProvider);
    const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

    expect(subject.searchProvider).toBe(mockSearchProvider);
  });

  describe('Results Component Configuration', () => {
    it('should display the Catalogue Number column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'catalogueNumber',
          caption: 'topazProvider.catalogueNumber'
        }]
      ));
    });

    it('should display the Description column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'description',
          caption: 'topazProvider.description'
        }]
      ));
    });

    it('should display the Size column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'size',
          caption: 'topazProvider.size'
        }]
      ));
    });

    it('should display the Item Type column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'type',
          caption: 'topazProvider.itemType'
        }]
      ));
    });

    it('should display the Price column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'price',
          caption: 'topazProvider.price',
          cellTextAlign: 'right'
        }]
      ));
    });

    it('should display the Price Per column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'pricePer',
          caption: 'topazProvider.pricePer'
        }]
      ));
    });

    it('should display the Labor Hours column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'laborHours',
          caption: 'topazProvider.laborHours',
        }]
      ));
    });

    it('should display the Labor Per column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'laborPer',
          caption: 'topazProvider.laborPer'
        }]
      ));
    });
  });
});
