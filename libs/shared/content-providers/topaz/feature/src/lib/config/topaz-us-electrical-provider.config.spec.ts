import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TopazUsElectricalProviderConfig } from './topaz-us-electrical-provider.config';
import { TopazSearchProvider } from '../adapters/topaz-search-provider.adapter';
import { of } from 'rxjs';
import { scopeName } from '../transloco.scope';

describe('Topaz US Electrical Provider Config', () => {

  beforeEach(() => {
    const topazSearchProviderStub = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeName }  }),
      translate(item) { return item; }
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        TopazUsElectricalProviderConfig,
        { provide: TopazSearchProvider, useFactory: () => topazSearchProviderStub }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(TopazUsElectricalProviderConfig);

    expect(subject).toBeDefined();
  });

  it('should configure the content provider name', () => {
    const subject = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;

    expect(subject.providerName).toEqual('topazProvider.providerName');
  });

  it('should configure the content provider key', () => {
    const subject = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;

    expect(subject.providerKey).toEqual('topaz-electrical-us');
  });

  it('should configure the content search adapter', () => {
    const mockSearchProvider = TestBed.inject(TopazSearchProvider);
    const subject = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;

    expect(subject.searchAdapter).toBe(mockSearchProvider);
  });

  describe('Results Component Configuration for US', () => {

    it('should display the Catalogue Number column', () => {
      const subject = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'usCatalogueNumber',
          caption: 'topazProvider.catalogueNumber',
          allowFiltering: true,
          allowSorting: true
        }]
      ));
    });

    it('should display the Description column', () => {
      const subject = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'longDescription',
          caption: 'topazProvider.description',
          allowSorting: true
        }]
      ));
    });

    it('should display the Size column', () => {
      const subject = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'size',
          caption: 'topazProvider.size',
          allowFiltering: true,
          allowSorting: true
        }]
      ));
    });

    it('should display the Item Type column', () => {
      const subject = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'itemType',
          caption: 'topazProvider.itemType',
          allowFiltering: true,
          allowSorting: true
        }]
      ));
    });

    it('should display the Manufacturer Name column', () => {
      const subject = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'manufacturerName',
          caption: 'topazProvider.manufacturer',
          allowFiltering: true,
          allowSorting: true
        }]
      ));
    });

    it('should display the Price / Labor Unit column', () => {
      const subject = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'pricePerUnit',
          caption: 'topazProvider.priceLaborUnit',
          cellTextAlign: 'right',
          allowSorting: true
        }]
      ));
    });

    it('should display the Price column', () => {
      const subject = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'usPrice',
          caption: 'topazProvider.price',
          cellTextAlign: 'right',
          precision: 2,
          allowSorting: true
        }]
      ));
    });

    it('should display the Labor Hours column', () => {
      const subject = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'trimbleLabor',
          caption: 'topazProvider.laborHours',
          precision: 3,
          allowSorting: true
        }]
      ));
    });
  });
});
