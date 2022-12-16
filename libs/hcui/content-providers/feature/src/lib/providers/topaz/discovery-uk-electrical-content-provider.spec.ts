import { TestBed } from '@angular/core/testing';
import { Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  DiscoverySearchAdapter,
  DiscoverySearchService,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { StateService } from '../../application-services/state.service';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { of, EMPTY, BehaviorSubject } from 'rxjs';
import { scopeName } from '../../transloco.scope';
import { DiscoveryUKElectricalContentProvider } from './discovery-uk-electrical-content-provider';
import { MockService } from 'ng-mocks';
import { filter } from 'rxjs/operators';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';

describe('Discovery Uk Electrical Content Provider', () => {
  let isSplitPriceLaborEnabledSubject: BehaviorSubject<boolean>;
  let translationLoaded: boolean;
  beforeEach(() => {
    translationLoaded = false;
    isSplitPriceLaborEnabledSubject = new BehaviorSubject(false);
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
          case `topaz.priceLaborUnit`:
            translation = 'priceLaborUnit';
            break;
        }

        return new BehaviorSubject(translation).asObservable().pipe(filter(() => translationLoaded));
      },
    });

    const stateServiceStub = MockService(StateService, {
      isSplitPriceLaborEnabled$: isSplitPriceLaborEnabledSubject.asObservable(),
    });

    const discoverySearchAdapterStub = MockService(DiscoverySearchAdapter);
    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      getItemDetails() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        DiscoveryUKElectricalContentProvider,
        { provide: DiscoverySearchAdapter, useFactory: () => discoverySearchAdapterStub },
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: scopeName,
          },
          multi: true,
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

    expect(subject).toBeDefined();
  });

  describe('Content Search Configuration', () => {
    it('should configure the content provider name', () => {
      translationLoaded = true;
      const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

      expect(subject.contentSearchConfig.providerName).toEqual('providerName');
    });

    it('should configure the provider key to match that of the provider', () => {
      translationLoaded = true;
      const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

      expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
    });

    it('should configure the content search adapter', () => {
      translationLoaded = true;
      const searchAdapter = TestBed.inject(DiscoverySearchAdapter);
      const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

      expect(subject.contentSearchConfig.searchAdapter).toBe(searchAdapter);
    });

    it('should set continent code as EU into the search provider filters', () => {
      translationLoaded = true;
      const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

      expect(subject.contentSearchConfig.searchAdapter.contentFilters).toEqual([{
        property: 'ContinentCode',
        values: ['EU'],
      },
      {
        property: 'CountryCodes',
        values: ['GB'],
      },
      {
        property: 'TradeDisciplines',
        values: ['Electrical'],
      }]);
    });

    it('should configure the content search adapter with price labor unit enabled', () => {
      isSplitPriceLaborEnabledSubject.next(true);
      translationLoaded = true;
      const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

      expect(
        (subject.contentSearchConfig.searchAdapter as DiscoverySearchAdapter).isSplitPriceLaborEnabled
      ).toBeTruthy();
    });

    it('should configure the content search adapter without price labor unit enabled', () => {
      translationLoaded = true;
      const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

      expect(
        (subject.contentSearchConfig.searchAdapter as DiscoverySearchAdapter).isSplitPriceLaborEnabled
      ).toBeFalsy();
    });

    describe('Results Component Configuration', () => {
      it('should display the Catalogue Number column', () => {
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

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
        const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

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
        const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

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
        const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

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
        const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'manufacturerName',
              caption: 'manufacturer',
            },
          ])
        );
      });

      it('should display price labor unit column when split price labor unit feature flag is not enabled', () => {
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'priceLaborUnit',
              caption: 'priceLaborUnit',
            },
          ])
        );
      });

      it('should display price unit column when split price labor unit feature flag is enabled', () => {
        isSplitPriceLaborEnabledSubject.next(true);
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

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
        const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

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
        const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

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
        const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);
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
          .withArgs(<DiscoveryItemResponse>{}, false)
          .and.returnValue(<DiscoveryItem>{
            catalogNumber: 'catalog-number-1',
            id: 'id-1',
            itemDescription: 'item-description-1',
            itemType: 'item-type-1',
            laborHours: 10,
            laborQuantity: 100,
            manufacturerName: 'manufacturer-name-1',
            measureType: measureType.measureType,
            priceLaborUnit: 100,
            priceQuantity: 100,
            size: 'size-1',
            unitPrice: 1000,
          });
        const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

        let item: ContentItem;
        subject.getContentDetails('id-1').subscribe((content) => (item = content));

        expect(item).toEqual({
          catalog: Catalog.Luckins,
          catalogNumber: 'catalog-number-1',
          itemDescription: 'item-description-1',
          itemId: 'id-1',
          itemType: 'item-type-1',
          laborHours: 10,
          manufacturerName: 'manufacturer-name-1',
          measureType: measureType.measureTypeEnum,
          priceQuantity: 100,
          laborQuantity: 100,
          priceLaborUnit: 100,
          priceLaborUnitMeasure: '',
          size: 'size-1',
          unitPrice: 1000,
        });
      });
    });
  });
});
