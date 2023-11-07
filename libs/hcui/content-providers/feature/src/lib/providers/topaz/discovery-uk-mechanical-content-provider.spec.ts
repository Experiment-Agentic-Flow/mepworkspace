import { TestBed } from '@angular/core/testing';
import { ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import {
  TopazComponentProvider,
  TOPAZ_COMPONENT_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { DiscoveryUKMechanicalContentProvider } from './discovery-uk-mechanical-content-provider';
import { ComponentPropertyMapper } from '../../utils/component-property-mapper';

describe('Discovery UK Mechanical Content Provider', () => {
  let componentSearchConfigFactory: ComponentSearchConfigFactory;
  beforeEach(() => {
    componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);
    spyOnAllFunctions(componentSearchConfigFactory);

    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      getItemDetails() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        DiscoveryUKMechanicalContentProvider,
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        { provide: ComponentSearchConfigFactory, useValue: componentSearchConfigFactory },
      ],
    });
  });

  it('should create', () => {
    (componentSearchConfigFactory.getSearchConfig as jasmine.Spy).and.returnValue(of());
    const subject = TestBed.inject(DiscoveryUKMechanicalContentProvider);
    expect(subject).toBeDefined();
  });

  it('should declare the provider key', () => {
    (componentSearchConfigFactory.getSearchConfig as jasmine.Spy).and.returnValue(of());
    const subject = TestBed.inject(DiscoveryUKMechanicalContentProvider);
    expect(subject.providerKey).toEqual(TOPAZ_COMPONENT_PROVIDER_KEY);
  });

  it('should declare the provider name', () => {
    const subject = TestBed.inject(DiscoveryUKMechanicalContentProvider);

    expect(subject.providerName).toBeDefined();
  });

  it('should provide expected search configuration', () => {
    const expectedConfig = { providerName: 'uk-mechanical' } as ContentSearchProviderConfig;
    (componentSearchConfigFactory.getSearchConfig as jasmine.Spy).and.returnValue(of(expectedConfig));

    const subject = TestBed.inject(DiscoveryUKMechanicalContentProvider);

    expect(subject.contentSearchConfig).toEqual(expectedConfig);
  });

  it('should be called with TopazComponentProvider.MechanicalUK search configuration', () => {
    (componentSearchConfigFactory.getSearchConfig as jasmine.Spy).and.returnValue(of());

    TestBed.inject(DiscoveryUKMechanicalContentProvider);

    expect(componentSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith(TopazComponentProvider.MechanicalUK);
  });

  describe('Content Details', () => {
    [
      { measureType: 'Count', measureTypeEnum: ItemMeasureType.Count },
      { measureType: 'Length', measureTypeEnum: ItemMeasureType.Length },
    ].forEach((measureType) => {
      it(`should return the correctly mapped content item with measure type ${measureType.measureType}`, () => {
        const componentPropsMapper = TestBed.inject(ComponentPropertyMapper);
        spyOn(componentPropsMapper, 'mapDiscoveryItemToComponent').and.returnValue({ componentProp: 'value' } as any);
        
        (componentSearchConfigFactory.getSearchConfig as jasmine.Spy).and.returnValue(of());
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
        const subject = TestBed.inject(DiscoveryUKMechanicalContentProvider);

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
