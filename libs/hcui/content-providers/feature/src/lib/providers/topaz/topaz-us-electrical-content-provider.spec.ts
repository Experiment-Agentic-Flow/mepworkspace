import { TestBed } from '@angular/core/testing';
import { Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TopazSearchAdapter, TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { scopeName } from '../../transloco.scope';
import { TopazUsElectricalContentProvider } from './topaz-us-electrical-content-provider';

describe('Topaz US Electrical Content Provider', () => {
  beforeEach(() => {
    const topazSearchAdapterStub = {};
    const topazSearchServiceStub = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeName } }),
      translate(item) {
        return item;
      },
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        TopazUsElectricalContentProvider,
        { provide: TopazSearchAdapter, useFactory: () => topazSearchAdapterStub },
        { provide: TopazSearchService, useFactory: () => topazSearchServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(TopazUsElectricalContentProvider);

    expect(subject).toBeDefined();
  });

  describe('Content Search Configuration', () => {
    it('should configure the content provider name', () => {
      const subject = TestBed.inject(TopazUsElectricalContentProvider);

      expect(subject.contentSearchConfig.providerName).toEqual('contentProviders.topaz.providerName');
    });

    it('should configure the provider key to match that of the provider', () => {
      const subject = TestBed.inject(TopazUsElectricalContentProvider);

      expect(subject.providerKey).toEqual(subject.providerKey);
    });

    it('should configure the content search adapter', () => {
      const mockSearchProvider = TestBed.inject(TopazSearchAdapter);
      const subject = TestBed.inject(TopazUsElectricalContentProvider);

      expect(subject.contentSearchConfig.searchAdapter).toBe(mockSearchProvider);
    });

    describe('Results Component Configuration for US', () => {
      it('should display the Catalogue Number column', () => {
        const subject = TestBed.inject(TopazUsElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'usCatalogueNumber',
              caption: 'contentProviders.topaz.catalogNumber',
              allowFiltering: true,
              allowSorting: true,
            },
          ])
        );
      });

      it('should display the Description column', () => {
        const subject = TestBed.inject(TopazUsElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'longDescription',
              caption: 'contentProviders.topaz.description',
              allowSorting: true,
            },
          ])
        );
      });

      it('should display the Size column', () => {
        const subject = TestBed.inject(TopazUsElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'size',
              caption: 'contentProviders.topaz.size',
              allowFiltering: true,
              allowSorting: true,
            },
          ])
        );
      });

      it('should display the Item Type column', () => {
        const subject = TestBed.inject(TopazUsElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'itemType',
              caption: 'contentProviders.topaz.itemType',
              allowFiltering: true,
              allowSorting: true,
            },
          ])
        );
      });

      it('should display the Manufacturer Name column', () => {
        const subject = TestBed.inject(TopazUsElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'manufacturerName',
              caption: 'contentProviders.topaz.manufacturer',
              allowFiltering: true,
              allowSorting: true,
            },
          ])
        );
      });

      it('should display the Price / Labor Unit column', () => {
        const subject = TestBed.inject(TopazUsElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'pricePerUnit',
              caption: 'contentProviders.topaz.priceLaborUnit',
              cellTextAlign: 'left',
              allowSorting: true,
            },
          ])
        );
      });

      it('should display the Price column', () => {
        const subject = TestBed.inject(TopazUsElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'usPrice',
              caption: 'contentProviders.topaz.price',
              cellTextAlign: 'right',
              precision: 2,
              allowSorting: true,
            },
          ])
        );
      });

      it('should display the Labor Hours column', () => {
        const subject = TestBed.inject(TopazUsElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'trimbleLabor',
              caption: 'contentProviders.topaz.laborHours',
              precision: 3,
              allowSorting: true,
            },
          ])
        );
      });
    });
  });

  describe('Content Details', () => {
    it('should return the correctly mapped content item', () => {
      const searchService = TestBed.inject(TopazSearchService);

      searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
        of({
          longDescription: 'item-description',
          measureType: 'Other',
          trimbleLabor: 1.5,
          laborUnit: 'C',
          usPrice: 10,
          size: 'size',
          itemId: 'item-id',
          manufacturerName: 'manufacturer',
          usCatalogueNumber: 'catalog-number',
          product: 'item-type',
          pricePerUnit: 100,
        })
      );

      const subject = TestBed.inject(TopazUsElectricalContentProvider);

      let item: ContentItem;
      subject.getContentDetails('item-id').subscribe((content) => (item = content));

      expect(item).toEqual({
        catalog: Catalog.TopazNaElectrical,
        catalogNumber: 'catalog-number',
        itemDescription: 'item-description',
        itemId: 'item-id',
        itemType: 'item-type',
        laborHours: 1.5,
        manufacturerName: 'manufacturer',
        measureType: ItemMeasureType.Count,
        priceLaborUnit: 100,
        priceLaborUnitMeasure: '',
        size: 'size',
        unitPrice: 10,
      });
    });

    it('should return the default value when the value is null or undefined in content item', () => {
      const searchService = TestBed.inject(TopazSearchService);

      searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
        of({
          longDescription: 'item-description',
          measureType: 'Length',
          laborUnit: 'C',
          usPrice: 10,
          size: 'size',
          itemId: 'item-id',
          manufacturerName: 'manufacturer',
          usCatalogueNumber: 'catalog-number',
          product: 'item-type',
          pricePerUnit: '',
        })
      );

      const subject = TestBed.inject(TopazUsElectricalContentProvider);

      let item: ContentItem;
      subject.getContentDetails('item-id').subscribe((content) => (item = content));

      expect(item).toEqual({
        catalog: Catalog.TopazNaElectrical,
        catalogNumber: 'catalog-number',
        itemDescription: 'item-description',
        itemId: 'item-id',
        itemType: 'item-type',
        laborHours: 0,
        manufacturerName: 'manufacturer',
        measureType: ItemMeasureType.Length,
        priceLaborUnit: 1,
        priceLaborUnitMeasure: '',
        size: 'size',
        unitPrice: 10,
      });
    });

    it('should call getItemDetails service with default isNoToasterOnError=false value when no value provided', () => {
      const searchService = TestBed.inject(TopazSearchService);
      searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
        of({
          longDescription: 'item-description',
          measureType: 'Length',
          laborUnit: 'C',
          usPrice: 10,
          size: 'size',
          itemId: 'item-id',
          manufacturerName: 'manufacturer',
          usCatalogueNumber: 'catalog-number',
          product: 'item-type',
          pricePerUnit: '',
        })
      );
      const subject = TestBed.inject(TopazUsElectricalContentProvider);

      subject.getContentDetails('item-id').subscribe();
      expect(searchService.getItemDetails).toHaveBeenCalledWith('item-id', false);
    });

    it('should call getItemDetails service with input value of isNoToasterOnError', () => {
      const searchService = TestBed.inject(TopazSearchService);
      searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
        of({
          longDescription: 'item-description',
          measureType: 'Length',
          laborUnit: 'C',
          usPrice: 10,
          size: 'size',
          itemId: 'item-id',
          manufacturerName: 'manufacturer',
          usCatalogueNumber: 'catalog-number',
          product: 'item-type',
          pricePerUnit: '',
        })
      );
      const subject = TestBed.inject(TopazUsElectricalContentProvider);

      subject.getContentDetails('item-id', true).subscribe();
      expect(searchService.getItemDetails).toHaveBeenCalledWith('item-id', true);
    });
  });
});
