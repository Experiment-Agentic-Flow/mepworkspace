import { TestBed } from '@angular/core/testing';
import { ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TOPAZ_COMPONENT_PROVIDER_KEY, TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { DiscoveryUKContentProvider } from './discovery-uk-content-provider';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { signal } from '@angular/core';
import { Region } from '@hcworkspace/shared/application-settings/model';

describe('Discovery Uk Content Provider', () => {
  beforeEach(() => {
    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      getItemDetails() {
        return EMPTY;
      },
    });
    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory, { getSearchConfig: () => EMPTY });

    const applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal('US' as Region)
    });

    TestBed.configureTestingModule({
      imports: [
      ],
      providers: [
        DiscoveryUKContentProvider,
        { provide: ComponentSearchConfigFactory, useFactory: () => componentSearchConfigFactory },
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        { provide: ApplicationSettingsApi, useFactory: () => applicationSettingsApi },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoveryUKContentProvider);

    expect(subject).toBeDefined();
  });

  it('should declare the provider key', () => {
    const subject = TestBed.inject(DiscoveryUKContentProvider);

    expect(subject.providerKey).toEqual(TOPAZ_COMPONENT_PROVIDER_KEY);
  });

  it('should provide UK search configuration', () => {
    const expectedConfig = { provider: 'uk' } as any;
    const configFactory = TestBed.inject(ComponentSearchConfigFactory);
    const applicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

    jest.spyOn(configFactory, 'getSearchConfig').mockReturnValue(of(expectedConfig));
    jest.spyOn(applicationSettingsApi, 'region').mockReturnValue('UK' as Region)

    const subject = TestBed.inject(DiscoveryUKContentProvider);

    expect(subject.contentSearchConfig).toEqual(expectedConfig);
    expect(configFactory.getSearchConfig).toHaveBeenCalledWith(TopazComponentProvider.UK, LaborUnits.TrimbleLabor, 'UK' as Region);
  });

  describe('Content Details', () => {
    [
      { measureType: 'Count', measureTypeEnum: ItemMeasureType.Count },
      { measureType: 'Length', measureTypeEnum: ItemMeasureType.Length },
    ].forEach((measureType) => {
      it(`should return the correctly mapped content item with measure type ${measureType.measureType}`, () => {

        const searchService = TestBed.inject(DiscoverySearchService);
        jest.spyOn(searchService, 'getItemDetails').mockReturnValue(of(<DiscoveryItemResponse>{}));
        jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockReturnValue(<DiscoveryItem>{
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
        const subject = TestBed.inject(DiscoveryUKContentProvider);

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
