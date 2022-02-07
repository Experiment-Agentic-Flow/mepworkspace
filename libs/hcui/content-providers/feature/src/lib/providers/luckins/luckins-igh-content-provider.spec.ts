import { TestBed } from '@angular/core/testing';
import { Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  LuckinsIghSearchAdapter,
  LuckinsSearchService,
} from '@hcworkspace/shared/content-providers/luckins/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { scopeName } from '../../transloco.scope';
import { LuckinsIghContentProvider } from './luckins-igh-content-provider';

describe('LuckinsIghContentProvider', () => {
  beforeEach(() => {
    const luckinsSearchService = {};
    const mockLuckinsIghSearchAdapter = {};
    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeName } }),
      translate(item) {
        return item;
      },
    };

    const licenseFacade = {
      featureDevPriceLabourUnit$: of(true),
      flagsLoaded$: of(true),
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        LuckinsIghContentProvider,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: LuckinsIghSearchAdapter, useFactory: () => mockLuckinsIghSearchAdapter },
        { provide: LuckinsSearchService, useFactory: () => luckinsSearchService },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(LuckinsIghContentProvider);
    expect(subject).toBeDefined();
  });

  describe('Content Search Configuration', () => {
    it('should configure the content provider name', () => {
      const subject = TestBed.inject(LuckinsIghContentProvider);

      expect(subject.contentSearchConfig.providerName).toBeDefined();
    });

    it('should configure the provider key to match that of the provider', () => {
      const subject = TestBed.inject(LuckinsIghContentProvider);

      expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
    });

    it('should configure the content search adapter', () => {
      const mockAdapter = TestBed.inject(LuckinsIghSearchAdapter);
      const subject = TestBed.inject(LuckinsIghContentProvider);

      expect(subject.contentSearchConfig.searchAdapter).toBe(mockAdapter);
    });

    describe('Results Component Configuration', () => {
      it('should display the Catalogue Number column', () => {
        const subject = TestBed.inject(LuckinsIghContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'catalogueNumber',
              caption: 'contentProviders.luckinsIgh.catalogNumber',
            },
          ])
        );
      });

      it('should display the Description column', () => {
        const subject = TestBed.inject(LuckinsIghContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'description',
              caption: 'contentProviders.luckinsIgh.description',
            },
          ])
        );
      });

      it('should display the Material column', () => {
        const subject = TestBed.inject(LuckinsIghContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'finish',
              caption: 'contentProviders.luckinsIgh.material',
            },
          ])
        );
      });

      it('should display the Manufacturer column', () => {
        const subject = TestBed.inject(LuckinsIghContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'manufacturer',
              caption: 'contentProviders.luckinsIgh.manufacturer',
            },
          ])
        );
      });

      it('should display the Price column', () => {
        const subject = TestBed.inject(LuckinsIghContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'price',
              caption: 'contentProviders.luckinsIgh.price',
              cellTextAlign: 'right',
            },
          ])
        );
      });

      it('should display the Price Per column and hide the Price Unit column when Price Labor Unit feature disabled', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureDevPriceLabourUnit$ = of(false);
        const subject = TestBed.inject(LuckinsIghContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'per',
              caption: 'contentProviders.luckinsIgh.pricePer',
              visible: true,
            },
            {
              dataField: 'per',
              caption: 'contentProviders.luckinsIgh.priceUnit',
              visible: false,
            },
          ])
        );
      });

      it('should hide the Price Per column and show the Price Unit column when Price Labor Unit feature enabled', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureDevPriceLabourUnit$ = of(true);
        const subject = TestBed.inject(LuckinsIghContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'per',
              caption: 'contentProviders.luckinsIgh.pricePer',
              visible: false,
            },
            {
              dataField: 'per',
              caption: 'contentProviders.luckinsIgh.priceUnit',
              visible: true,
            },
          ])
        );
      });
    });

    describe('Content Details', () => {
      it('should return the correctly mapped content item', () => {
        const searchService = TestBed.inject(LuckinsSearchService);

        searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
          of({
            basicDetails: {
              catalogueNumber: 'catalog-number',
              shortDescription: 'item-description',
            },
            sizesString: ['size'],
            sizes: [
              {
                priceUnit: 'M',
                priceQuantity: 100,
                harrisonPriceData: 200,
                stdLaborHours: 1.5,
              },
            ],
            quantityIs: '0',
            tsiItemCode: 'item-id',
            manufacturerName: 'manufacturer',
            materialName: 'material',
          })
        );

        const subject = TestBed.inject(LuckinsIghContentProvider);

        let item: ContentItem;
        subject.getContentDetails('item-id').subscribe((content) => (item = content));

        expect(item).toEqual({
          catalog: Catalog.LuckinsIGH,
          catalogNumber: 'catalog-number',
          itemDescription: 'item-description',
          itemId: 'item-id',
          laborHours: 1.5,
          manufacturerName: 'manufacturer',
          materialName: 'material',
          measureType: ItemMeasureType.Length,
          priceLaborUnit: 100,
          priceLaborUnitMeasure: 'M',
          size: 'size',
          unitPrice: 200,
        });
      });

      it('should return the default value when the value is null or undefined in content item', () => {
        const searchService = TestBed.inject(LuckinsSearchService);

        searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
          of({
            basicDetails: {
              catalogueNumber: 'catalog-number',
              shortDescription: 'item-description',
            },
            sizesString: ['size'],
            sizes: [
              {
                priceUnit: 'M1',
              },
            ],
            quantityIs: '0',
            tsiItemCode: 'item-id',
            manufacturerName: 'manufacturer',
            materialName: 'material',
          })
        );

        const subject = TestBed.inject(LuckinsIghContentProvider);

        let item: ContentItem;
        subject.getContentDetails('item-id').subscribe((content) => (item = content));

        expect(item).toEqual({
          catalog: Catalog.LuckinsIGH,
          catalogNumber: 'catalog-number',
          itemDescription: 'item-description',
          itemId: 'item-id',
          laborHours: 0,
          manufacturerName: 'manufacturer',
          materialName: 'material',
          measureType: ItemMeasureType.Count,
          priceLaborUnit: 1,
          priceLaborUnitMeasure: 'M1',
          size: 'size',
          unitPrice: 0,
        });
      });
    });
  });
});
