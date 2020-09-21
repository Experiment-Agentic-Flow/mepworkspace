import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TopazElectricalProviderConfig } from './topaz-electrical-provider.config';
import { TopazSearchProvider } from '../adapters/topaz-search-provider.adapter';
import { of } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

describe('TopazElectricalProviderConfig', () => {

  beforeEach(() => {
    const topazSearchProviderStub = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess'  }),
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
        { provide: TopazSearchProvider, useFactory: () => topazSearchProviderStub },
        { provide: ApplicationSettingsFacade, useValue: {} }
      ]
    });
  });

  it('should create', () => {
    const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacadeStub.companySettings$ = of(<any>{
      region: 'US'
    });
    const subject = TestBed.get(TopazElectricalProviderConfig);

    expect(subject).toBeDefined();
  });

  it('should configure the content name', () => {
    const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacadeStub.companySettings$ = of(<any>{
      region: 'US'
    });

    const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

    expect(subject.providerName).toEqual('Topaz Electrical');
  });

  it('should configure the content search provider', () => {
    const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacadeStub.companySettings$ = of(<any>{
      region: 'US'
    });

    const mockSearchProvider = TestBed.get(TopazSearchProvider);
    const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

    expect(subject.searchProvider).toBe(mockSearchProvider);
  });

  describe('Results Component Configuration for US', () => {

    beforeEach(() => {
      const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
      appSettingsFacadeStub.companySettings$ = of(<any>{
        region: 'US'
      });

    });

    it('should display the Catalogue Number column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'usCatalogueNumber',
          caption: 'topazProvider.catalogueNumber'
        }]
      ));
    });

    it('should display the Description column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'longDescription',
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
          dataField: 'itemType',
          caption: 'topazProvider.itemType'
        }]
      ));
    });

    it('should display the Manufacturer Name column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'manufacturerName',
          caption: 'topazProvider.manufacturer'
        }]
      ));
    });

    it('should display the Price / Labor Unit column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'priceLabor',
          caption: 'topazProvider.priceLaborUnit',
          cellTextAlign: 'right'
        }]
      ));
    });

    it('should display the Price column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'usPrice',
          caption: 'topazProvider.price',
          cellTextAlign: 'right'
        }]
      ));
    });

    it('should display the Labor Hours column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'trimbleLabor',
          caption: 'topazProvider.laborHours',
        }]
      ));
    });
  });

  describe('Results Component Configuration for Canada', () => {

    beforeEach(() => {
      const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
      appSettingsFacadeStub.companySettings$ = of(<any>{
        region: 'CA'
      });

    });

    it('should display the Catalogue Number column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'canCatalogueNumber',
          caption: 'topazProvider.catalogueNumber'
        }]
      ));
    });

    it('should display the Description column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'longDescription',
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
          dataField: 'itemType',
          caption: 'topazProvider.itemType'
        }]
      ));
    });

    it('should display the Manufacturer Name column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'manufacturerName',
          caption: 'topazProvider.manufacturer'
        }]
      ));
    });

    it('should display the Price / Labor Unit column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'priceLabor',
          caption: 'topazProvider.priceLaborUnit',
          cellTextAlign: 'right'
        }]
      ));
    });

    it('should display the Price column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'canPrice',
          caption: 'topazProvider.price',
          cellTextAlign: 'right'
        }]
      ));
    });

    it('should display the Labor Hours column', () => {
      const subject = TestBed.get(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'trimbleLabor',
          caption: 'topazProvider.laborHours',
        }]
      ));
    });
  });

});
