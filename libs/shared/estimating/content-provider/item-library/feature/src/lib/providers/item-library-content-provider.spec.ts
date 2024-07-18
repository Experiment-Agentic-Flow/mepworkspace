import { TestBed } from '@angular/core/testing';
import { Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { of } from 'rxjs';
import { ItemLibraryContentProvider } from './item-library-content-provider';
import { ComponentPropertyMapper } from '../utils/component-property-mapper';
import { MockService } from 'ng-mocks';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('Item Library Content Provider', () => {
  let estimatesApi: EstimatesApi;


  estimatesApi = MockService(EstimatesApi);
  estimatesApi.selectedEstimate$ = of({
    id: '1111',
    name: 'test',
    physicalDrawings: [],
    version: 2,
    laborUnits: LaborUnits.TrimbleLabor,
  } as Estimate);
  beforeEach(() => {
    const componentMapper = MockService(ComponentPropertyMapper);
    const contentListManagementService = MockService(ContentListManagementService);

    TestBed.configureTestingModule({
      providers: [
        ItemLibraryContentProvider,
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: ContentListManagementService, useFactory: () => contentListManagementService },
        { provide: ComponentPropertyMapper, useFactory: () => componentMapper },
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

      [
        { laborEstimate: LaborUnits.Labor2, labor1: 10, labor2: 11, labor3: 12, expectedLabor: 11 },
        { laborEstimate: LaborUnits.TrimbleLabor, labor1: 10, labor2: 11, labor3: 12, expectedLabor: 10 },
        { laborEstimate: LaborUnits.Labor3, labor1: 10, labor2: 11, labor3: 12, expectedLabor: 12 },
        { laborEstimate: "", labor1: 10, labor2: 11, labor3: 12, expectedLabor: 0 }
      ].forEach((labor) => {
        it('should return the correctly mapped content item', () => {
          const componentPropsMapper = TestBed.inject(ComponentPropertyMapper);
          estimatesApi.selectedEstimate$ = of({
            id: '1111',
            name: 'test',
            physicalDrawings: [],
            version: 2,
            laborUnits: labor.laborEstimate,
          } as Estimate);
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
                laborHours: labor.labor1,
                labor2Hours: labor.labor2,
                labor3Hours: labor.labor3,
                unitPrice: 50,
                itemType: 'item-type',
              }
            })
          );

          const subject = TestBed.inject(ItemLibraryContentProvider);

          let item: ContentItem;
          subject.getContentDetails('item-id').subscribe((content) => (item = content));

          expect(item).toEqual({
            catalog: Catalog.ItemLibrary,
            catalogNumber: 'catalog-number',
            itemDescription: 'item-description',
            itemId: 'item-id',
            itemType: 'item-type',
            laborHours: labor.expectedLabor,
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

      it('should set default values if the values are undefined or null for the mapped item', () => {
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
            }
          })
        );

        const subject = TestBed.inject(ItemLibraryContentProvider);

        let item: ContentItem;
        subject.getContentDetails('item-id').subscribe((content) => (item = content));

        expect(item).toEqual({
          catalog: Catalog.ItemLibrary,
          catalogNumber: 'catalog-number',
          itemDescription: 'item-description',
          itemId: 'item-id',
          itemType: 'item-type',
          laborHours: 0,
          manufacturerName: 'manufacturer',
          materialName: 'material',
          measureType: ItemMeasureType.Length,
          priceQuantity: 1,
          laborQuantity: 1,
          size: 'size',
          unitPrice: 0,
          itemProps: {},
        });
      });
    });
  });
});
