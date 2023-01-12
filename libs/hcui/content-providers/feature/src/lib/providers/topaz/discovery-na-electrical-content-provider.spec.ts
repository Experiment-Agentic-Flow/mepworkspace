import { TestBed } from '@angular/core/testing';
import { Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  DiscoverySearchAdapter,
  DiscoverySearchAdapterFactory,
  DiscoverySearchService,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { of, EMPTY, BehaviorSubject } from 'rxjs';
import { scopeName } from '../../transloco.scope';
import { DiscoveryNAElectricalContentProvider } from './discovery-na-electrical-content-provider';
import { MockService } from 'ng-mocks';
import { filter } from 'rxjs/operators';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { StateService } from '../../application-services/state.service';

describe('Discovery NA Electrical Content Provider', () => {
  let translationLoaded: boolean;
  beforeEach(() => {
    translationLoaded = false;
    const translocoServiceStub = MockService(TranslocoService, <any>{
      selectTranslate(key) {
        let translation: string;

        switch (key) {
          case `topaz.providerName`:
            translation = 'providerName';
            break;
          case `topaz.catalogNumber`:
            translation = 'catalogNumber';
            break;
          case `topaz.description`:
            translation = 'description';
            break;
          case `topaz.size`:
            translation = 'size';
            break;
          case `topaz.itemType`:
            translation = 'itemType';
            break;
          case `topaz.manufacturer`:
            translation = 'manufacturer';
            break;
          case `topaz.price`:
            translation = 'price';
            break;
          case `topaz.laborHours`:
            translation = 'laborHours';
            break;
          case `topaz.priceUnit`:
            translation = 'priceUnit';
            break;
        }

        return new BehaviorSubject(translation).asObservable().pipe(filter(() => translationLoaded));
      },
    });

    const searchAdapterFactoryStub = MockService(DiscoverySearchAdapterFactory, {
      createAdapter: () => MockService(DiscoverySearchAdapter),
    });
    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      getItemDetails() {
        return EMPTY;
      },
    });
    const stateServiceStub = MockService(StateService, {
      isDiscoveryDrillDownEnabled$: of(false)
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        DiscoveryNAElectricalContentProvider,
        { provide: DiscoverySearchAdapterFactory, useFactory: () => searchAdapterFactoryStub },
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: scopeName,
          },
          multi: true,
        },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

    expect(subject).toBeDefined();
  });

  it('should declare the provider key', () => {
    const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

    expect(subject.providerKey).toEqual(Catalog.TopazNaElectrical);
  });

  describe('Content Search Configuration', () => {
    it('should configure the content provider name', () => {
      translationLoaded = true;
      const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

      expect(subject.contentSearchConfig.providerName).toEqual('providerName');
    });

    it('should configure the provider key to match that of the provider', () => {
      translationLoaded = true;
      const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

      expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
    });

    it('should configure the content search adapter', () => {
      translationLoaded = true;
      const searchAdapterFactory = TestBed.inject(DiscoverySearchAdapterFactory);
      const expectedAdapter = new DiscoverySearchAdapter(undefined, undefined, []);
      spyOn(searchAdapterFactory, 'createAdapter')
        .withArgs([
          {
            property: 'ContinentCode',
            values: ['NA'],
          },
          {
            property: 'TradeDisciplines',
            values: ['Electrical'],
          },
        ], false)
        .and.returnValue(expectedAdapter);
      const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

      expect(subject.contentSearchConfig.searchAdapter).toEqual(expectedAdapter);
    });

    it('should configure the content search adapter with filter categories disabled when drilldown feature flag is disabled', () => {
      const flagSubject = new BehaviorSubject(false);
      const stateService = TestBed.inject(StateService);
      stateService.isDiscoveryDrillDownEnabled$ = flagSubject.asObservable();

      const searchAdapterFactory = TestBed.inject(DiscoverySearchAdapterFactory);
      spyOn(searchAdapterFactory, 'createAdapter')
      
      TestBed.inject(DiscoveryNAElectricalContentProvider);

      expect(searchAdapterFactory.createAdapter).toHaveBeenCalledWith(jasmine.anything(), false);
    });

    it('should configure the content search adapter with filter categories enabled when drilldown feature flag is enabled', () => {
      const flagSubject = new BehaviorSubject(true);
      const stateService = TestBed.inject(StateService);
      stateService.isDiscoveryDrillDownEnabled$ = flagSubject.asObservable();

      const searchAdapterFactory = TestBed.inject(DiscoverySearchAdapterFactory);
      spyOn(searchAdapterFactory, 'createAdapter')
      
      TestBed.inject(DiscoveryNAElectricalContentProvider);

      expect(searchAdapterFactory.createAdapter).toHaveBeenCalledWith(jasmine.anything(), true);
    });

    describe('Results Component Configuration', () => {
      it('should display the Catalogue Number column', () => {
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'catalogNumber',
              caption: 'catalogNumber',
            },
          ])
        );
      });

      it('should display the Description column', () => {
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'itemDescription',
              caption: 'description',
            },
          ])
        );
      });

      it('should display the Size column', () => {
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'size',
              caption: 'size',
            },
          ])
        );
      });

      it('should display the Item Type column', () => {
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'itemType',
              caption: 'itemType',
            },
          ])
        );
      });

      it('should display the Manufacturer Name column', () => {
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'manufacturerName',
              caption: 'manufacturer',
            },
          ])
        );
      });

      it('should display price unit column', () => {
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'priceQuantity',
              caption: 'priceUnit',
            },
          ])
        );
      });

      it('should display the Price column', () => {
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'unitPrice',
              caption: 'price',
              cellTextAlign: 'right',
              precision: 2,
            },
          ])
        );
      });

      it('should display the Labor Hours column', () => {
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'laborHours',
              caption: 'laborHours',
              precision: 3,
            },
          ])
        );
      });
    });

    describe('Result Filter Fields', () => {
      let resultFilterFields;
      beforeEach(() => {
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);
        resultFilterFields = (subject.contentSearchConfig.searchAdapter as DiscoverySearchAdapter).resultFilterFields;
      });

      it('should configure "Manufacturer" to filter the search results', () => {
        expect(resultFilterFields[0].fieldKey).toEqual('manufacturerName');
        expect(resultFilterFields[0].fieldDescription).toEqual('manufacturer');
      });

      it('should configure "Item Type" to filter the search results', () => {
        expect(resultFilterFields[1].fieldKey).toEqual('productClass');
        expect(resultFilterFields[1].fieldDescription).toEqual('itemType');
      });

      it('should configure "Size" to filter the search results', () => {
        expect(resultFilterFields[2].fieldKey).toEqual('componentName');
        expect(resultFilterFields[2].fieldDescription).toEqual('size');
      });
    });
  });

  describe('Content Details', () => {
    [
      { measureType: 'Count', measureTypeEnum: ItemMeasureType.Count },
      { measureType: 'Length', measureTypeEnum: ItemMeasureType.Length },
    ].forEach((measureType) => {
      it(`should return the correctly mapped content item with measure type ${measureType.measureType}`, () => {
        const searchService = TestBed.inject(DiscoverySearchService);
        spyOn(searchService, 'getItemDetails')
          .withArgs('id-1')
          .and.returnValue(of(<DiscoveryItemResponse>{}));
        spyOn(discoveryItemMapper, 'mapToDiscoveryItem')
          .withArgs(<DiscoveryItemResponse>{})
          .and.returnValue(<DiscoveryItem>{
            catalogNumber: 'catalog-number-1',
            id: 'id-1',
            itemDescription: 'item-description-1',
            itemType: 'item-type-1',
            laborHours: 10,
            laborQuantity: 100,
            manufacturerName: 'manufacturer-name-1',
            measureType: measureType.measureType,
            priceQuantity: 100,
            size: 'size-1',
            unitPrice: 1000,
          });
        const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

        let item: ContentItem;
        subject.getContentDetails('id-1').subscribe((content) => (item = content));

        expect(item).toEqual({
          catalog: Catalog.TopazNaElectrical,
          catalogNumber: 'catalog-number-1',
          itemDescription: 'item-description-1',
          itemId: 'id-1',
          itemType: 'item-type-1',
          laborHours: 10,
          manufacturerName: 'manufacturer-name-1',
          measureType: measureType.measureTypeEnum,
          priceQuantity: 100,
          laborQuantity: 100,
          priceLaborUnitMeasure: '',
          size: 'size-1',
          unitPrice: 1000,
        });
      });
    });
  });
});
