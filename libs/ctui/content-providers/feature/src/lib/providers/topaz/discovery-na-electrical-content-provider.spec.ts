import { TestBed } from '@angular/core/testing';
import { Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  DiscoverySearchAdapter,
  DiscoverySearchAdapterFactory,
  DiscoverySearchService,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { filter } from 'rxjs/operators';
import { StateService } from '../../aplication-services/state.service';
import { featureScopeName } from '../../transloco.scope';
import { DiscoveryNAElectricalContentProvider } from './discovery-na-electrical-content-provider';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ModelSourcesTemplateComponent } from '../../templates/model-sources-template.component';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';

describe('Discovery NA Electrical Content Provider', () => {
  let translationLoaded: boolean;
  const licenseFacade = <any>{
    featureFlagData$: EMPTY,
  };

  const stateService = <any>{
    access3DViewer$: EMPTY,
  };

  beforeEach(() => {
    translationLoaded = false;
    const translocoServiceStub = MockService(TranslocoService, <any>{
      selectTranslate(key) {
        let translation: string;

        switch (key) {
          case `topaz.naElectricalProviderName`:
            translation = 'naElectricalProviderName';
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

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: StateService, useFactory: () => stateService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        DiscoveryNAElectricalContentProvider,
        { provide: DiscoverySearchAdapterFactory, useFactory: () => searchAdapterFactoryStub },
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

    expect(subject).toBeDefined();
  });

  describe('Content Search Configuration', () => {
    it('should configure the content provider name', () => {
      translationLoaded = true;
      const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

      expect(subject.contentSearchConfig.providerName).toEqual('naElectricalProviderName');
    });

    it('should configure the provider key to match that of the provider', () => {
      translationLoaded = true;
      const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

      expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
    });

    it('should configure the content search adapter', () => {
      translationLoaded = true;
      const searchAdapterFactory = TestBed.inject(DiscoverySearchAdapterFactory);

      const expectedAdapter = new DiscoverySearchAdapter(undefined, undefined, [], []);
      const searchAdapterFactorySpy = spyOn(searchAdapterFactory, 'createAdapter').and.returnValue(expectedAdapter);

      const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

      expect(searchAdapterFactorySpy).toHaveBeenCalledOnceWith([
        {
          property: 'ContinentCode',
          values: ['NA'],
        },
        {
          property: 'TradeDisciplines',
          values: ['Electrical'],
        },
      ]);
      expect(subject.contentSearchConfig.searchAdapter).toEqual(expectedAdapter);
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

      [true, false].forEach((value) => {
        it('should display the 3D column', () => {
          translationLoaded = true;
          const stateService = TestBed.inject(StateService);
          stateService.access3DViewer$ = of(value);
          const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);
          expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
            jasmine.arrayContaining([
              {
                dataField: 'modelSources',
                caption: '3D',
                width: 48,
                customCellTemplate: {
                  templateName: 'modelSourcesCell',
                  component: ModelSourcesTemplateComponent,
                },
                visible: value,
              },
            ])
          );
        });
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
          catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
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
