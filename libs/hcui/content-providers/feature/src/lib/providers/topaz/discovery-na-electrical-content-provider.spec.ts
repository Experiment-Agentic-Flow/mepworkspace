import { TestBed } from '@angular/core/testing';
import { ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  DiscoverySearchService
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider, TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TranslocoTestingModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { DiscoveryNAElectricalContentProvider } from './discovery-na-electrical-content-provider';
import { ComponentPropertyMapper } from '../../utils/component-property-mapper';
import { StateService } from '../../application-services/state.service';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('Discovery NA Electrical Content Provider', () => {
  beforeEach(() => {
    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      getItemDetails() {
        return EMPTY;
      },
    });
    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory, { getSearchConfig: () => EMPTY });

    const stateServiceStub = MockService(StateService, {
      selectedEstimate$: of({ laborUnits: LaborUnits.TrimbleLabor }),
      featureNECALabor$: of(false)
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        DiscoveryNAElectricalContentProvider,
        { provide: ComponentSearchConfigFactory, useFactory: () => componentSearchConfigFactory },
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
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

  it('should declare the provider key', () => {
    const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

    expect(subject.providerKey).toEqual(TOPAZ_COMPONENT_PROVIDER_KEY);
  });

  it('should provide NA Electrical search configuration', () => {
    const expectedConfig = { provider: 'na-elec' } as any;
    const configFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(configFactory, 'getSearchConfig').withArgs(TopazComponentProvider.ElectricalNA).and.returnValue(of(expectedConfig));

    const subject = TestBed.inject(DiscoveryNAElectricalContentProvider);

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
            installationType: 'installation-type-1',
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
          installationType: 'installation-type-1',
          laborHours: 10,
          manufacturerName: 'manufacturer-name-1',
          measureType: measureType.measureTypeEnum,
          priceQuantity: 100,
          laborQuantity: 100,
          size: 'size-1',
          unitPrice: 1000,
          itemProps: { componentProp: 'value' },
          laborValues: {},
        });
      });
    });
  });

  describe('NECA data feature flag', () => {
    [
      {
        flag: true,
        laborHours: 0,
        laborValues: {
          [LaborUnits.NECANormal]: 5.0,
          [LaborUnits.NECADifficult]: 6.0,
          [LaborUnits.NECAVeryDifficult]: 7.0
        },
        expectedLaborValues: {
          [LaborUnits.NECANormal]: 5.0,
          [LaborUnits.NECADifficult]: 6.0,
          [LaborUnits.NECAVeryDifficult]: 7.0
        }
      },
      {
        flag: false,
        laborHours: 10,
        laborValues: null,
        expectedLaborValues: {}
      },
    ].forEach((test) => {
      it(`should return the neca labor values when flag is set to ${test.flag}`, () => {
        const componentPropsMapper = TestBed.inject(ComponentPropertyMapper);
        spyOn(componentPropsMapper, 'mapDiscoveryItemToComponent').and.returnValue({ componentProp: 'value' } as any);
        const stateService = TestBed.inject(StateService);
        stateService.featureNECALabor$ = of(test.flag);

        const searchService = TestBed.inject(DiscoverySearchService);
        spyOn(searchService, 'getItemDetails')
          .withArgs('id-1')
          .and.returnValue(of(<DiscoveryItemResponse>{}));
        spyOn(discoveryItemMapper, 'mapToDiscoveryItem')
          .withArgs(<DiscoveryItemResponse>{})
          .and.returnValue(<any>{
            catalogNumber: 'catalog-number-1',
            id: 'id-1',
            itemDescription: 'item-description-1',
            itemType: 'item-type-1',
            installationType: 'installation-type-1',
            laborHours: test.laborHours,
            laborQuantity: 100,
            manufacturerName: 'manufacturer-name-1',
            measureType: 'Length',
            priceQuantity: 100,
            size: 'size-1',
            unitPrice: 1000,
            laborValues: test.laborValues,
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
          installationType: 'installation-type-1',
          laborHours: test.laborHours,
          manufacturerName: 'manufacturer-name-1',
          measureType: ItemMeasureType.Length,
          priceQuantity: 100,
          laborQuantity: 100,
          size: 'size-1',
          unitPrice: 1000,
          itemProps: { componentProp: 'value' },
          laborValues: test.expectedLaborValues,
        });
      });
    });
  });
});
