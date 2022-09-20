import { TestBed } from '@angular/core/testing';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { AssembliesDataAccessStateService } from './assemblies-data-access-state.service';
import { ContentProvidersStateService } from './content-providers-state.service';

describe('AssembliesDataAccessStateService', () => {
  let discoverySearchService: DiscoverySearchService;
  let contentProvidersStateService: ContentProvidersStateService;

  beforeEach(() => {
    discoverySearchService = MockService(DiscoverySearchService);
    spyOnAllFunctions(discoverySearchService);

    contentProvidersStateService = MockService(ContentProvidersStateService);
    spyOnAllFunctions(contentProvidersStateService);
    contentProvidersStateService.isSplitPriceLaborEnabled$ = new Subject<boolean>();

    TestBed.configureTestingModule({
      providers: [
        AssembliesDataAccessStateService,
        {
          provide: DiscoverySearchService,
          useValue: discoverySearchService,
        },
        {
          provide: ContentProvidersStateService,
          useValue: contentProvidersStateService,
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesDataAccessStateService);
    expect(subject).toBeTruthy();
  });

  describe('getItemsDetails', () => {
    it('should call getItemsDetails from DiscoverySearchService and get DiscoveryItems', (done) => {
      const subject = TestBed.inject(AssembliesDataAccessStateService);
      const itemIds = ['1', '2'];
      const discoveryItemResponses = [
        {
          componentId: 'component-id-1',
          componentName: 'NULL',
          references: {
            catalogNumber: 'catalog-number-1',
          },
          product: {
            class: 'class-1',
            description: 'description-1',
            manufacturerName: 'manufacturer-name-1',
          },
          attributes: {
            measureType: 'measure-type-1',
          },
          contributors: [
            {
              provider: 'traser',
              data: {
                column3Price: 1000,
                uomQuantity: 100,
              },
            },
            {
              provider: 'accubid',
              data: {
                accubidLabor: 100,
                uomQuantity: 10,
              },
            },
          ],
        },
      ] as DiscoveryItemResponse[];

      const expectedDiscoveryItem: DiscoveryItem = new DiscoveryItem();
      expectedDiscoveryItem.catalogNumber = 'catalog-number-1';
      expectedDiscoveryItem.id = 'component-id-1';
      expectedDiscoveryItem.itemDescription = 'description-1';
      expectedDiscoveryItem.itemType = 'class-1';
      expectedDiscoveryItem.laborHours = 1000;
      expectedDiscoveryItem.laborQuantity = 10;
      expectedDiscoveryItem.manufacturerName = 'manufacturer-name-1';
      expectedDiscoveryItem.measureType = 'measure-type-1';
      expectedDiscoveryItem.size = 'No Size';
      expectedDiscoveryItem.priceLaborUnit = 100;
      expectedDiscoveryItem.priceQuantity = 100;
      expectedDiscoveryItem.unitPrice = 1000;

      (contentProvidersStateService.isSplitPriceLaborEnabled$ as Subject<boolean>).next(false);
      (discoverySearchService.getItemsDetails as jasmine.Spy).and.returnValue(of(discoveryItemResponses));
      
      subject.getItemsDetails(itemIds).subscribe((items) => {
        expect(items[0]).toEqual(expectedDiscoveryItem);
        done();
      });
      expect(discoverySearchService.getItemsDetails).toHaveBeenCalledWith(itemIds)
    });
  });
});
