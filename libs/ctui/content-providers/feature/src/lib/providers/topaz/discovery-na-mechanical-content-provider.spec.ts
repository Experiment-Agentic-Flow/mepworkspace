import { TestBed } from '@angular/core/testing';
import { ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import {
  TOPAZ_COMPONENT_PROVIDER_KEY,
  TopazComponentProvider,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { DiscoveryNAMechanicalContentProvider } from './discovery-na-mechanical-content-provider';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('Discovery NA Mechanical Content Provider', () => {
  let componentSearchConfigFactory: ComponentSearchConfigFactory;
  beforeEach(() => {
    componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);

    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      getItemDetails() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        DiscoveryNAMechanicalContentProvider,
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        { provide: ComponentSearchConfigFactory, useValue: componentSearchConfigFactory },
      ],
    });
  });

  it('should create', () => {
    jest.spyOn(componentSearchConfigFactory, 'getSearchConfig').mockReturnValue(of());
    const subject = TestBed.inject(DiscoveryNAMechanicalContentProvider);
    expect(subject).toBeDefined();
  });

  it('should declare the provider key', () => {
    jest.spyOn(componentSearchConfigFactory, 'getSearchConfig').mockReturnValue(of());
    const subject = TestBed.inject(DiscoveryNAMechanicalContentProvider);
    expect(subject.providerKey).toEqual(TOPAZ_COMPONENT_PROVIDER_KEY);
  });

  it('should provide expected search configuration', () => {
    const expectedConfig = { providerName: 'na-mechanical' } as ContentSearchProviderConfig;
    jest.spyOn(componentSearchConfigFactory, 'getSearchConfig').mockReturnValue(of(<any>expectedConfig));

    const subject = TestBed.inject(DiscoveryNAMechanicalContentProvider);

    expect(subject.contentSearchConfig).toEqual(expectedConfig);
    expect(componentSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith(TopazComponentProvider.MechanicalNA, LaborUnits.TrimbleLabor);
  });

  it('should be called with TopazComponentProvider.MechanicalNA search configuration', () => {
    jest.spyOn(componentSearchConfigFactory, 'getSearchConfig').mockReturnValue(of());

    TestBed.inject(DiscoveryNAMechanicalContentProvider);

    expect(componentSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith(TopazComponentProvider.MechanicalNA, LaborUnits.TrimbleLabor);
  });

  describe('Content Details', () => {
    [
      { measureType: 'Count', measureTypeEnum: ItemMeasureType.Count },
      { measureType: 'Length', measureTypeEnum: ItemMeasureType.Length },
    ].forEach((measureType) => {
      it(`should return the correctly mapped content item with measure type ${measureType.measureType}`, () => {
        jest.spyOn(componentSearchConfigFactory, 'getSearchConfig').mockReturnValue(of());
        const searchService = TestBed.inject(DiscoverySearchService);
        jest.spyOn(searchService, 'getItemDetails').mockReturnValue(of(<DiscoveryItemResponse>{}));
        jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockReturnValue(
          <DiscoveryItem>{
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
          }
        );
        const subject = TestBed.inject(DiscoveryNAMechanicalContentProvider);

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
          size: 'size-1',
          unitPrice: 1000,
        });
        expect(discoveryItemMapper.mapToDiscoveryItem).toHaveBeenCalledWith(expect.any(Object), LaborUnits.TrimbleLabor);
      });
    });
  });
});
