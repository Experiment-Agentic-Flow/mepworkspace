import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { BuildingDataProviderConfig } from './building-data-provider.config';
import { of } from 'rxjs';
import { BuildingDataSearchProvider } from '../adapters/building-data-search-provider.adapter';
import { scopeName } from '../transloco.scope';

describe('BuildingDataProviderConfig', () => {
  beforeEach(() => {
    const mockBuildingDataSearchProvider = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeName } }),
      translate(item) {
        return item;
      }
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        BuildingDataProviderConfig,
        { provide: BuildingDataSearchProvider, useFactory: () => mockBuildingDataSearchProvider }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(BuildingDataProviderConfig);

    expect(subject).toBeDefined();
  });

  it('should configure the content provider name', () => {
    const subject = TestBed.inject(BuildingDataProviderConfig) as BuildingDataProviderConfig;

    expect(subject.providerName).toBeDefined();
  });

  it('should configure the content provider key', () => {
    const subject = TestBed.inject(BuildingDataProviderConfig) as BuildingDataProviderConfig;

    expect(subject.providerKey).toBeDefined();
  });

  it('should configure the content search provider', () => {
    const mockAdapter = TestBed.inject(BuildingDataSearchProvider);
    const subject = TestBed.inject(BuildingDataProviderConfig) as BuildingDataProviderConfig;

    expect(subject.searchAdapter).toBe(mockAdapter);
  });

  describe('Results Component Configuration', () => {
    it('should display the Item Description column', () => {
      const subject = TestBed.inject(BuildingDataProviderConfig) as BuildingDataProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
        jasmine.arrayContaining([
          {
            dataField: 'longDescription',
            caption: 'buildingDataProvider.itemDescription',
            allowSorting: true
          }
        ])
      );
    });

    it('should display the Material column', () => {
      const subject = TestBed.inject(BuildingDataProviderConfig) as BuildingDataProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
        jasmine.arrayContaining([
          {
            dataField: 'materialName',
            caption: 'buildingDataProvider.material',
            allowFiltering: true,
            allowSorting: true
          }
        ])
      );
    });

    it('should display the Install Methold column', () => {
      const subject = TestBed.inject(BuildingDataProviderConfig) as BuildingDataProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
        jasmine.arrayContaining([
          {
            dataField: 'installType',
            caption: 'buildingDataProvider.installMethod',
            allowFiltering: true,
            allowSorting: true
          }
        ])
      );
    });

    it('should display the Product Line column', () => {
      const subject = TestBed.inject(BuildingDataProviderConfig) as BuildingDataProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
        jasmine.arrayContaining([
          {
            dataField: 'productLine',
            caption: 'buildingDataProvider.productLine',
            allowFiltering: true,
            allowSorting: true
          }
        ])
      );
    });

    it('should display the Item Type column', () => {
      const subject = TestBed.inject(BuildingDataProviderConfig) as BuildingDataProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
        jasmine.arrayContaining([
          {
            dataField: 'product',
            caption: 'buildingDataProvider.itemType',
            allowFiltering: true,
            allowSorting: true
          }
        ])
      );
    });

    it('should display the Manufacturer column', () => {
      const subject = TestBed.inject(BuildingDataProviderConfig) as BuildingDataProviderConfig;

      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
        jasmine.arrayContaining([
          {
            dataField: 'manufacturerName',
            caption: 'buildingDataProvider.manufacturer',
            allowFiltering: true,
            allowSorting: true
          }
        ])
      );
    });
  });
});
