import { TestBed } from '@angular/core/testing';
import { ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../aplication-services/state.service';
import { DiscoveryNAElectricalContentProvider } from './discovery-na-electrical-content-provider';
import {
  TopazComponentProvider,
  TOPAZ_COMPONENT_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('Discovery NA Electrical Content Provider', () => {
  let componentSearchConfigFactory: ComponentSearchConfigFactory;
  let stateService: StateService;

  beforeEach(() => {
    componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);

    stateService = MockService(StateService);
    stateService.access3DViewer$ = of(false);

    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      getItemDetails() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        DiscoveryNAElectricalContentProvider,
        { provide: StateService, useValue: stateService },
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        { provide: ComponentSearchConfigFactory, useValue: componentSearchConfigFactory },
      ],
    });
  });

  it('should create', () => {
    jest.spyOn(componentSearchConfigFactory, 'getSearchConfig').mockReturnValue(of());
    const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);
    expect(subject).toBeDefined();
  });

  it('should declare the provider key', () => {
    jest.spyOn(componentSearchConfigFactory, 'getSearchConfig').mockReturnValue(of());
    const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);
    expect(subject.providerKey).toEqual(TOPAZ_COMPONENT_PROVIDER_KEY);
  });

  it('should provide expected search configuration', () => {
    const expectedConfig = {
      providerName: 'na-electrical',
      components: {
        resultsComponent: {
          componentConfig: {
            gridOptions: null,
          },
        },
      },
    } as ContentSearchProviderConfig;

    jest.spyOn(componentSearchConfigFactory, 'getSearchConfig').mockReturnValue(of(<any>expectedConfig));

    const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

    expect(subject.contentSearchConfig).toEqual(expectedConfig);
    expect(componentSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor);
  });

  it('should provide configuration with 3D column when gave FF to access3DViewer', () => {
    const expectedConfig = {
      providerName: 'na-electrical',
      components: {
        resultsComponent: {
          componentConfig: {
            gridOptions: {
              columns: [],
            },
          },
        },
      },
    } as ContentSearchProviderConfig;

    jest.spyOn(componentSearchConfigFactory, 'getSearchConfig').mockReturnValue(of(<any>expectedConfig));
    stateService.access3DViewer$ = of(true);
    const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

    expect(
      subject.contentSearchConfig.components.resultsComponent.componentConfig.gridOptions.columns[0].dataField
    ).toEqual('modelSources');
    expect(
      subject.contentSearchConfig.components.resultsComponent.componentConfig.gridOptions.columns[0].caption
    ).toEqual('3D');
  });

  it('should be called with TopazComponentProvider.ElectricalNA search configuration', () => {
    jest.spyOn(componentSearchConfigFactory, 'getSearchConfig').mockReturnValue(of());

    TestBed.inject(DiscoveryNAElectricalContentProvider);

    expect(componentSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor);
  });

  describe('Content Details', () => {
    [
      { measureType: 'Count', measureTypeEnum: ItemMeasureType.Count },
      { measureType: 'Length', measureTypeEnum: ItemMeasureType.Length },
    ].forEach((measureType) => {
      it(`should return the correctly mapped content item with measure type ${measureType.measureType}`, () => {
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
        jest.spyOn(componentSearchConfigFactory, 'getSearchConfig').mockReturnValue(of());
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
          size: 'size-1',
          unitPrice: 1000,
        });
        expect(discoveryItemMapper.mapToDiscoveryItem).toHaveBeenCalledWith(expect.any(Object), LaborUnits.TrimbleLabor);
      });
    });
  });
});
