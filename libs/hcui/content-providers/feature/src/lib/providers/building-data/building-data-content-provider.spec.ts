import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { scopeName } from '../../transloco.scope';
import { BuildingDataSearchAdapter } from '@hcworkspace/shared/content-providers/building-data/data-access';
import { BuildingDataContentProvider } from './building-data-content-provider';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

describe('BuildingDataContentProvider', () => {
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
        BuildingDataContentProvider,
        { provide: BuildingDataSearchAdapter, useFactory: () => mockBuildingDataSearchProvider }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(BuildingDataContentProvider);

    expect(subject).toBeDefined();
  });

  describe('Content Search Configuration', () => {
    it('should configure the content provider name', () => {
      const subject = TestBed.inject(BuildingDataContentProvider);
  
      expect(subject.contentSearchConfig.providerName).toBeDefined();
    });
  
    it('should configure the provider key to match that of the provider', () => {
      const subject = TestBed.inject(BuildingDataContentProvider);
  
      expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
    });
  
    it('should configure the content search adapter', () => {
      const mockAdapter = TestBed.inject(BuildingDataSearchAdapter);
      const subject = TestBed.inject(BuildingDataContentProvider);
  
      expect(subject.contentSearchConfig.searchAdapter).toBe(mockAdapter);
    });
  
    describe('Results Component Configuration', () => {
      it('should display the Catalogue Number column', () => {
        const subject = TestBed.inject(BuildingDataContentProvider);
  
        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
          [{
            dataField: 'catalogueNumber',
            caption: 'contentProviders.buildingData.catalogNumber',
            allowFiltering: true,
            allowSorting: true
          }]
        ));
      });

      it('should display the Item Description column', () => {
        const subject = TestBed.inject(BuildingDataContentProvider);
  
        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'longDescription',
              caption: 'contentProviders.buildingData.itemDescription',
              allowSorting: true
            }
          ])
        );
      });
  
      it('should display the Material column', () => {
        const subject = TestBed.inject(BuildingDataContentProvider);
  
        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'materialName',
              caption: 'contentProviders.buildingData.material',
              allowFiltering: true,
              allowSorting: true
            }
          ])
        );
      });
  
      it('should display the Install Methold column', () => {
        const subject = TestBed.inject(BuildingDataContentProvider);
  
        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'installType',
              caption: 'contentProviders.buildingData.installMethod',
              allowFiltering: true,
              allowSorting: true
            }
          ])
        );
      });
  
      it('should display the Item Type column', () => {
        const subject = TestBed.inject(BuildingDataContentProvider);
  
        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'product',
              caption: 'contentProviders.buildingData.itemType',
              allowFiltering: true,
              allowSorting: true
            }
          ])
        );
      });
  
      it('should display the Manufacturer column', () => {
        const subject = TestBed.inject(BuildingDataContentProvider);
  
        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'manufacturerName',
              caption: 'contentProviders.buildingData.manufacturer',
              allowFiltering: true,
              allowSorting: true
            }
          ])
        );
      });
    });
  });

  describe('Content Details', ()=> {
    it('should return an observable of the mapped content item', () => {
      const subject = TestBed.inject(BuildingDataContentProvider);
      
      let item;
      subject.getContentDetails('item-id').subscribe(content => item = content);
      
      expect(item.itemId).toEqual('item-id');
      expect(item.catalog).toEqual(Catalog.BuildingData);
    });
  })
});
