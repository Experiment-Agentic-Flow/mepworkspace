import { TestBed } from '@angular/core/testing';
import { ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import {
  TopazComponentProvider,
  TOPAZ_COMPONENT_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { DiscoveryUKElectricalContentProvider } from './discovery-uk-electrical-content-provider';
import { ComponentPropertyMapper } from '../../utils/component-property-mapper';

describe('Discovery Uk Electrical Content Provider', () => {
  beforeEach(() => {
    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      getItemDetails() {
        return EMPTY;
      },
    });
    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory, { getSearchConfig: () => EMPTY });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DiscoveryUKElectricalContentProvider,
        { provide: ComponentSearchConfigFactory, useFactory: () => componentSearchConfigFactory },
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

    expect(subject).toBeDefined();
  });

  it('should declare the provider key', () => {
    const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

    expect(subject.providerKey).toEqual(TOPAZ_COMPONENT_PROVIDER_KEY);
  });

  it('should declare the provider name', () => {
    const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

    expect(subject.providerName).toBeDefined();
  });

  it('should provide UK Electrical search configuration', () => {
    const expectedConfig = { provider: 'uk-elec' } as any;
    const configFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(configFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.ElectricalUK)
      .and.returnValue(of(expectedConfig));

    const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

    expect(subject.contentSearchConfig).toEqual(expectedConfig);
  });

  describe('Content Details', () => {
    [
      { measureType: 'Count', measureTypeEnum: ItemMeasureType.Count },
      { measureType: 'Length', measureTypeEnum: ItemMeasureType.Length },
    ].forEach((measureType) => {
      it(`should return the correctly mapped content item with measure type ${measureType.measureType}`, () => {
        const componentPropsMapper = TestBed.inject(ComponentPropertyMapper);
        spyOn(componentPropsMapper, 'mapDiscoveryItemToComponent').and.returnValue({ componentProp: 'value' } as any);
        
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
        const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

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
          itemProps: { componentProp: 'value' }
        });
      });
    });
  });
});
