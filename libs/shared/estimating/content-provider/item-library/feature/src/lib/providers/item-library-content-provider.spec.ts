import { TestBed } from '@angular/core/testing';
import { Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { of } from 'rxjs';
import { ItemLibraryContentProvider } from './item-library-content-provider';
import { ComponentPropertyMapper } from '../utils/component-property-mapper';
import { MockService } from 'ng-mocks';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { LaborHelperService } from '../utils/labor-helper.service';

describe('Item Library Content Provider', () => {
  const componentMapper = MockService(ComponentPropertyMapper);
  const contentListManagementService = MockService(ContentListManagementService);
  let featureFlagApi: FeatureFlagsApi;
  let estimatesApi: EstimatesApi;
  let laborHelperService: LaborHelperService;
  beforeEach(() => {
    estimatesApi = MockService(EstimatesApi);
    laborHelperService = MockService(LaborHelperService);
    estimatesApi.selectedEstimate$ = of({
      id: '1111',
      laborUnits: LaborUnits.TrimbleLabor,
    } as Estimate);

    featureFlagApi = MockService(FeatureFlagsApi);
    featureFlagApi.getFeatureFlagStatus = () => of(false);
    TestBed.configureTestingModule({
      providers: [
        ItemLibraryContentProvider,
        { provide: ContentListManagementService, useFactory: () => contentListManagementService },
        { provide: ComponentPropertyMapper, useFactory: () => componentMapper },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: FeatureFlagsApi, useValue: featureFlagApi },
        { provide: LaborHelperService, useValue: laborHelperService },
      ],
    });
  });

  describe('constructor()', () => {
    it('should create', () => {
      const subject = TestBed.inject(ItemLibraryContentProvider);

      expect(subject).toBeDefined();
    });

    it('should declare the provider key', () => {
      const subject = TestBed.inject(ItemLibraryContentProvider);

      expect(subject.providerKey).toEqual(Catalog.ItemLibrary);
    });

    describe('Content Details', () => {
      it('should return the correctly mapped content item', () => {
        jest.spyOn(componentMapper, 'mapLibraryItemToComponent').mockReturnValue({ componentProp: 'value' } as any);

        const searchService = TestBed.inject(ContentListManagementService);
        jest.spyOn(searchService, 'getItem').mockReturnValue(
          of({
            description: 'item-description',
            id: 'item-id',
            listId: 'list-id',
            source: 'source',
            sourceName: 'source-name',
            sourceIdentifier: 'source-identifier',
            itemProps: {
              catalogNumber: 'catalog-number',
              manufacturer: 'manufacturer',
              material: 'material',
              size: 'size',
              measureType: 'count',
              priceQuantity: 100,
              laborQuantity: 100,
              laborHours: 10,
              unitPrice: 50,
              itemType: 'item-type',
            },
          })
        );

        const subject = TestBed.inject(ItemLibraryContentProvider);

        let item: ContentItem;
        subject.getContentDetails('item-id').subscribe((content) => {
          item = content;

          expect(item).toEqual({
            catalog: Catalog.ItemLibrary,
            catalogNumber: 'catalog-number',
            itemDescription: 'item-description',
            itemId: 'item-id',
            itemType: 'item-type',
            laborHours: 10,
            laborValues: {
              labor2Hours: 0,
              labor3Hours: 0,
              laborHours: 10,
            },
            manufacturerName: 'manufacturer',
            materialName: 'material',
            measureType: ItemMeasureType.Count,
            priceQuantity: 100,
            laborQuantity: 100,
            size: 'size',
            unitPrice: 50,
            itemProps: { componentProp: 'value' },
          });
        });
      });

      it('should return trimble labor values when estimate is not selected', () => {
        jest.spyOn(componentMapper, 'mapLibraryItemToComponent').mockReturnValue({ componentProp: 'value' } as any);

        const searchService = TestBed.inject(ContentListManagementService);
        jest.spyOn(searchService, 'getItem').mockReturnValue(
          of({
            description: 'item-description',
            id: 'item-id',
            listId: 'list-id',
            source: 'source',
            sourceName: 'source-name',
            sourceIdentifier: 'source-identifier',
            itemProps: {
              catalogNumber: 'catalog-number',
              manufacturer: 'manufacturer',
              material: 'material',
              size: 'size',
              measureType: 'count',
              priceQuantity: 100,
              laborQuantity: 100,
              laborHours: 10,
              unitPrice: 50,
              itemType: 'item-type',
            },
          })
        );

        const subject = TestBed.inject(ItemLibraryContentProvider);

        let item: ContentItem;
        subject.getContentDetails('item-id').subscribe((content) => {
          item = content;

          expect(item).toEqual({
            catalog: Catalog.ItemLibrary,
            catalogNumber: 'catalog-number',
            itemDescription: 'item-description',
            itemId: 'item-id',
            itemType: 'item-type',
            laborHours: 10,
            laborValues: {
              labor2Hours: 0,
              labor3Hours: 0,
              laborHours: 10,
            },
            manufacturerName: 'manufacturer',
            materialName: 'material',
            measureType: ItemMeasureType.Count,
            priceQuantity: 100,
            laborQuantity: 100,
            size: 'size',
            unitPrice: 50,
            itemProps: { componentProp: 'value' },
          });
        });
      });

      [
        { estimateLabor: LaborUnits.Labor2, expectedLabor: 11 },
        { estimateLabor: LaborUnits.TrimbleLabor, expectedLabor: 10 },
        { estimateLabor: LaborUnits.Labor3, expectedLabor: 12 },
        { estimateLabor: LaborUnits.NECADifficult, expectedLabor: 0 },
      ].forEach((testCase) =>
        it('should return the correctly mapped content item, featureFlagMultipleLaborColumns is true', () => {
          const componentPropsMapper = TestBed.inject(ComponentPropertyMapper);
          featureFlagApi.getFeatureFlagStatus = () => of(true);
          estimatesApi.selectedEstimate$ = of({ laborUnits: testCase.estimateLabor } as Estimate);
          jest
            .spyOn(componentPropsMapper, 'mapLibraryItemToComponent')
            .mockReturnValue({ componentProp: 'value' } as any);

          const searchService = TestBed.inject(ContentListManagementService);
          jest.spyOn(searchService, 'getItem').mockReturnValue(
            of({
              description: 'item-description',
              id: 'item-id',
              listId: 'list-id',
              source: 'source',
              sourceName: 'source-name',
              sourceIdentifier: 'source-identifier',
              itemProps: {
                catalogNumber: 'catalog-number',
                manufacturer: 'manufacturer',
                material: 'material',
                size: 'size',
                measureType: 'count',
                priceQuantity: 100,
                laborQuantity: 100,
                laborHours: 10,
                labor2Hours: 11,
                labor3Hours: 12,
                unitPrice: 50,
                itemType: 'item-type',
              },
            })
          );

          const subject = TestBed.inject(ItemLibraryContentProvider);

          let item: ContentItem;
          subject.getContentDetails('item-id').subscribe((content) => {
            item = content;

            expect(item).toEqual({
              catalog: Catalog.ItemLibrary,
              catalogNumber: 'catalog-number',
              itemDescription: 'item-description',
              itemId: 'item-id',
              itemType: 'item-type',
              laborHours: testCase.expectedLabor,
              manufacturerName: 'manufacturer',
              materialName: 'material',
              measureType: ItemMeasureType.Count,
              priceQuantity: 100,
              laborQuantity: 100,
              size: 'size',
              unitPrice: 50,
              itemProps: { componentProp: 'value' },
            });
          });
        })
      );

      it('should return trimble labor value as default when estimate is not selected', () => {
        const componentPropsMapper = TestBed.inject(ComponentPropertyMapper);
        featureFlagApi.getFeatureFlagStatus = () => of(true);
        estimatesApi.selectedEstimate$ = of(undefined);
        jest
          .spyOn(componentPropsMapper, 'mapLibraryItemToComponent')
          .mockReturnValue({ componentProp: 'value' } as any);

        const searchService = TestBed.inject(ContentListManagementService);
        jest.spyOn(searchService, 'getItem').mockReturnValue(
          of({
            description: 'item-description',
            id: 'item-id',
            listId: 'list-id',
            source: 'source',
            sourceName: 'source-name',
            sourceIdentifier: 'source-identifier',
            itemProps: {
              catalogNumber: 'catalog-number',
              manufacturer: 'manufacturer',
              material: 'material',
              size: 'size',
              measureType: 'count',
              priceQuantity: 100,
              laborQuantity: 100,
              laborHours: 10,
              labor2Hours: 11,
              labor3Hours: 12,
              unitPrice: 50,
              itemType: 'item-type',
            },
          })
        );

        const subject = TestBed.inject(ItemLibraryContentProvider);

        let item: ContentItem;
        subject.getContentDetails('item-id').subscribe((content) => {
          item = content;

          expect(item).toEqual({
            catalog: Catalog.ItemLibrary,
            catalogNumber: 'catalog-number',
            itemDescription: 'item-description',
            itemId: 'item-id',
            itemType: 'item-type',
            laborHours: 10,
            manufacturerName: 'manufacturer',
            materialName: 'material',
            measureType: ItemMeasureType.Count,
            priceQuantity: 100,
            laborQuantity: 100,
            size: 'size',
            unitPrice: 50,
            itemProps: { componentProp: 'value' },
          });
        });
      });

      [true, false].forEach((featureFlagMultipleLabor) => {
        it('should set default values if the values are undefined or null for the mapped item', () => {
          featureFlagApi.getFeatureFlagStatus = () => of(featureFlagMultipleLabor);
          const componentPropsMapper = TestBed.inject(ComponentPropertyMapper);
          jest.spyOn(componentPropsMapper, 'mapLibraryItemToComponent').mockReturnValue(undefined);
          const searchService = TestBed.inject(ContentListManagementService);
          jest.spyOn(searchService, 'getItem').mockReturnValue(
            of({
              description: 'item-description',
              id: 'item-id',
              listId: 'list-id',
              source: 'source',
              sourceName: 'source-name',
              sourceIdentifier: 'source-identifier',
              itemProps: {
                catalogNumber: 'catalog-number',
                manufacturer: 'manufacturer',
                material: 'material',
                size: 'size',
                measureType: 'length',
                priceQuantity: undefined,
                laborQuantity: undefined,
                laborHours: undefined,
                unitPrice: undefined,
                itemType: 'item-type',
              },
            })
          );

          const subject = TestBed.inject(ItemLibraryContentProvider);

          let item: ContentItem;
          subject.getContentDetails('item-id').subscribe((content) => {
            item = content;

            expect(item).toEqual({
              catalog: Catalog.ItemLibrary,
              catalogNumber: 'catalog-number',
              itemDescription: 'item-description',
              itemId: 'item-id',
              itemType: 'item-type',
              laborHours: 0,
              laborValues: {
                labor2Hours: 0,
                labor3Hours: 0,
                laborHours: 0,
              },
              manufacturerName: 'manufacturer',
              materialName: 'material',
              measureType: ItemMeasureType.Length,
              priceQuantity: 1,
              laborQuantity: 1,
              size: 'size',
              unitPrice: 0,
              itemProps: {
                componentProp: 'value',
              },
            });
          });
        });
      });

      [true, false].forEach((featureMigrateLegacyItems) => {
        it(`should set price origin to ${
          featureMigrateLegacyItems ? 'CompanyDefined' : 'Undefined'
        } when Migrate Legacy Items feature flag is ${featureMigrateLegacyItems ? 'enabled' : 'disabled'}`, () => {
          featureFlagApi.getFeatureFlagStatus = () => of(featureMigrateLegacyItems);
          const componentPropsMapper = TestBed.inject(ComponentPropertyMapper);
          jest.spyOn(componentPropsMapper, 'mapLibraryItemToComponent').mockReturnValue(undefined);
          const searchService = TestBed.inject(ContentListManagementService);
          jest.spyOn(searchService, 'getItem').mockReturnValue(
            of({
              description: 'item-description',
              id: 'item-id',
              listId: 'list-id',
              source: 'source',
              sourceName: 'source-name',
              sourceIdentifier: 'source-identifier',
              itemProps: {
                catalogNumber: 'catalog-number',
                manufacturer: 'manufacturer',
                material: 'material',
                size: 'size',
                measureType: 'length',
                priceQuantity: undefined,
                laborQuantity: undefined,
                laborHours: undefined,
                unitPrice: undefined,
                itemType: 'item-type',
              },
            })
          );

          const subject = TestBed.inject(ItemLibraryContentProvider);

          let item: ContentItem;
          subject.getContentDetails('item-id').subscribe((content) => {
            item = content;

            expect(item).toEqual({
              catalog: Catalog.ItemLibrary,
              catalogNumber: 'catalog-number',
              itemDescription: 'item-description',
              itemId: 'item-id',
              itemType: 'item-type',
              laborHours: 0,
              laborValues: {
                labor2Hours: 0,
                labor3Hours: 0,
                laborHours: 0,
              },
              manufacturerName: 'manufacturer',
              materialName: 'material',
              measureType: ItemMeasureType.Length,
              priceQuantity: 1,
              laborQuantity: 1,
              size: 'size',
              unitPrice: 0,
              itemProps: {
                componentProp: 'value',
              },
              priceOrigin: featureMigrateLegacyItems ? 'CompanyDefined' : undefined,
            });
          });
        });
      });
    });
  });
});
