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
import { TranslocoTestingModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { DiscoveryUKElectricalContentProvider } from './discovery-uk-electrical-content-provider';
import { ComponentPropertyMapper } from '../../utils/component-property-mapper';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { StateService } from '../../application-services/state.service';

describe('Discovery Uk Electrical Content Provider', () => {
  let laborUnits$: BehaviorSubject<LaborUnits>;
  beforeEach(() => {
    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      getItemDetails() {
        return EMPTY;
      },
    });
    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory, { getSearchConfig: () => EMPTY });
    laborUnits$ = new BehaviorSubject(LaborUnits.TrimbleLabor);
    const stateServiceStub = MockService(StateService, {
      laborUnits$: laborUnits$.asObservable(),
      isTopazExtendedAttributesEnabled$: of(true),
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
        { provide: StateService, useFactory: () => stateServiceStub },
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

  it('should provide UK Electrical search configuration', () => {
    const expectedConfig = { provider: 'uk-elec' } as any;
    const configFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(configFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.ElectricalUK, LaborUnits.TrimbleLabor, true)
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
        laborUnits$.next(LaborUnits.NECANormal);
        spyOn(discoveryItemMapper, 'mapToDiscoveryItem')
          .withArgs(<DiscoveryItemResponse>{}, LaborUnits.NECANormal)
          .and.returnValue(<DiscoveryItem>{
            catalogNumber: 'catalog-number-1',
            id: 'id-1',
            itemDescription: 'item-description-1',
            itemType: 'item-type-1',
            installationType: 'installation-type-1',
            material: 'material-1',
            color: 'color-1',
            finish: 'finish-1',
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

        expect(item).toEqual(
          jasmine.objectContaining({
            catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
            catalogNumber: 'catalog-number-1',
            itemDescription: 'item-description-1',
            itemId: 'id-1',
            itemType: 'item-type-1',
            installationType: 'installation-type-1',
            material: 'material-1',
            color: 'color-1',
            finish: 'finish-1',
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
        spyOn(componentPropsMapper, 'mapDiscoveryItemToComponent').and.returnValue({ componentProp: 'value' } as any);

        const searchService = TestBed.inject(DiscoverySearchService);
        spyOn(searchService, 'getItemDetails')
          .withArgs('id-1')
          .and.returnValue(of(<DiscoveryItemResponse>{}));
        laborUnits$.next(laborUnits);
        spyOn(discoveryItemMapper, 'mapToDiscoveryItem')
          .withArgs(<DiscoveryItemResponse>{}, laborUnits)
          .and.returnValue(<DiscoveryItem>{
            catalogNumber: 'catalog-number-1',
            id: 'id-1',
            itemDescription: 'item-description-1',
            itemType: 'item-type-1',
            installationType: 'installation-type-1',
            material: 'material-1',
            color: 'color-1',
            finish: 'finish-1',
            measureType: 'Count',
            laborHours: 10,
            laborQuantity: 100,
            manufacturerName: 'manufacturer-name-1',
            priceQuantity: 100,
            size: 'size-1',
            unitPrice: 1000,
          });
        const subject = TestBed.inject(DiscoveryUKElectricalContentProvider);

        let item: ContentItem;
        subject.getContentDetails('id-1').subscribe((content) => (item = content));

        expect(item).toEqual(
          jasmine.objectContaining({
            catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
            catalogNumber: 'catalog-number-1',
            itemDescription: 'item-description-1',
            itemId: 'id-1',
            itemType: 'item-type-1',
            installationType: 'installation-type-1',
            material: 'material-1',
            color: 'color-1',
            finish: 'finish-1',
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
