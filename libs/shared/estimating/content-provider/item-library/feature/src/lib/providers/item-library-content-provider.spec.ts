import { TestBed } from '@angular/core/testing';
import { Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { of } from 'rxjs';
import { ItemLibraryContentProvider } from './item-library-content-provider';
import { ComponentPropertyMapper } from '../utils/component-property-mapper';
import { MockService } from 'ng-mocks';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';

describe('Item Library Content Provider', () => {
  beforeEach(() => {
    const componentMapper = MockService(ComponentPropertyMapper);
    const contentListManagementService = MockService(ContentListManagementService);

    TestBed.configureTestingModule({
      providers: [
        ItemLibraryContentProvider,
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
      it('should return the correctly mapped content item', () => {
        const componentPropsMapper = TestBed.inject(ComponentPropertyMapper);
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
          itemProps: {},
        });
      });
    });
  });
});
