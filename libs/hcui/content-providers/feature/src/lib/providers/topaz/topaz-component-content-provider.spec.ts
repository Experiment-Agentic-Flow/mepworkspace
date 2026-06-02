import { TestBed } from '@angular/core/testing';
import { ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoverySearchService } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/estimating/content/topaz/model';
import { discoveryItemMapper } from '@hcworkspace/shared/estimating/content/topaz/util';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import {
  TopazComponentProvider,
  TOPAZ_COMPONENT_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { ComponentPropertyMapper } from '../../utils/component-property-mapper';
import { TopazComponentContentProvider } from './topaz-component-content-provider';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('TopazComponentContentProvider', () => {
  let laborUnits$: BehaviorSubject<LaborUnits>;
  beforeEach(() => {
    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      getItemDetails() {
        return EMPTY;
      },
    });
    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory, { getSearchConfig: () => EMPTY });

    const estimatesApiStub = MockService(EstimatesApi, {
      laborUnits$: of(LaborUnits.TrimbleLabor),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        TopazComponentContentProvider,
        { provide: ComponentSearchConfigFactory, useFactory: () => componentSearchConfigFactory },
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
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
    const subject = TestBed.inject(TopazComponentContentProvider);

    expect(subject).toBeDefined();
  });

  it('should declare the provider key', () => {
    const subject = TestBed.inject(TopazComponentContentProvider);

    expect(subject.providerKey).toEqual(TOPAZ_COMPONENT_PROVIDER_KEY);
  });

  describe('Content Details', () => {
    [
      { measureType: 'Count', measureTypeEnum: ItemMeasureType.Count },
      { measureType: 'Length', measureTypeEnum: ItemMeasureType.Length },
    ].forEach((measureType) => {
      it(`should return the correctly mapped content item with measure type ${measureType.measureType}`, () => {
        const componentPropsMapper = TestBed.inject(ComponentPropertyMapper);
        jest
          .spyOn(componentPropsMapper, 'mapDiscoveryItemToComponent')
          .mockReturnValue({ componentProp: 'value' } as any);

        const searchService = TestBed.inject(DiscoverySearchService);
        const getItemDetailsSpy = jest
          .spyOn(searchService, 'getItemDetails')
          .mockReturnValue(of(<DiscoveryItemResponse>{}));

        const estimatesApi = TestBed.inject(EstimatesApi);
        estimatesApi.laborUnits$ = of(LaborUnits.NECANormal);
        const mapToDiscoveryItemSpy = jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockReturnValue(<
          DiscoveryItem
        >{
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
        const subject = TestBed.inject(TopazComponentContentProvider);

        let item: ContentItem;
        subject.getContentDetails('id-1').subscribe((content) => (item = content));

        expect(getItemDetailsSpy).toHaveBeenCalledWith('id-1');
        expect(mapToDiscoveryItemSpy).toHaveBeenCalledWith(expect.anything(), LaborUnits.NECANormal);

        expect(item).toEqual(
          expect.objectContaining({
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
            size: 'size-1',
            unitPrice: 1000,
            itemProps: { componentProp: 'value' },
          })
        );
      });
    });
  });

  describe('Labor Hours', () => {
    Object.keys(LaborUnits).forEach((key) => {
      const laborUnits = LaborUnits[key];
      it(`should get labor hours according to selected labor unit ${laborUnits}`, () => {
        const componentPropsMapper = TestBed.inject(ComponentPropertyMapper);
        jest
          .spyOn(componentPropsMapper, 'mapDiscoveryItemToComponent')
          .mockReturnValue({ componentProp: 'value' } as any);

        const searchService = TestBed.inject(DiscoverySearchService);
        const getItemDetailsSpy = jest
          .spyOn(searchService, 'getItemDetails')
          .mockReturnValue(of(<DiscoveryItemResponse>{}));
        const estimatesApi = TestBed.inject(EstimatesApi);
        estimatesApi.laborUnits$ = of(laborUnits);
        const mapToDiscoveryItemSpy = jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockReturnValue(<
          DiscoveryItem
        >{
          catalogNumber: 'catalog-number-1',
          id: 'id-1',
          itemDescription: 'item-description-1',
          itemType: 'item-type-1',
          installationType: 'installation-type-1',
          measureType: 'Count',
          laborHours: 10,
          laborQuantity: 100,
          manufacturerName: 'manufacturer-name-1',
          priceQuantity: 100,
          size: 'size-1',
          unitPrice: 1000,
        });
        const subject = TestBed.inject(TopazComponentContentProvider);

        let item: ContentItem;
        subject.getContentDetails('id-1').subscribe((content) => (item = content));

        expect(getItemDetailsSpy).toHaveBeenCalledWith('id-1');
        expect(mapToDiscoveryItemSpy).toHaveBeenCalledWith(expect.anything(), laborUnits);

        expect(item).toEqual(
          expect.objectContaining({
            catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
            catalogNumber: 'catalog-number-1',
            itemDescription: 'item-description-1',
            itemId: 'id-1',
            itemType: 'item-type-1',
            installationType: 'installation-type-1',
            laborHours: 10,
            manufacturerName: 'manufacturer-name-1',
            measureType: ItemMeasureType.Count,
            priceQuantity: 100,
            laborQuantity: 100,
            size: 'size-1',
            unitPrice: 1000,
            itemProps: { componentProp: 'value' },
          })
        );
      });
    });
  });
});
