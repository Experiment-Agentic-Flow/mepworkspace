import { TestBed } from '@angular/core/testing';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ContentListManagerService } from '../services/content-list-manager.service';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { CustomAssembliesApiService } from './custom-assemblies-api.service';
import { AssembliesFacade } from '../+state/assemblies.facade';
import { AiDesignationsFacade } from '../+state/ai-designations/ai-designations.facade';

describe('CustomAssembliesApiService', () => {
  let discoverySearchService: DiscoverySearchService;
  let contentListManagerService: ContentListManagerService;
  let estimateLineItemService: EstimateLineItemService;
  let assembliesFacade: AssembliesFacade;
  let aiDesignationsFacade: AiDesignationsFacade;

  beforeEach(() => {
    discoverySearchService = MockService(DiscoverySearchService);
    contentListManagerService = MockService(ContentListManagerService);
    estimateLineItemService = MockService(EstimateLineItemService);
    assembliesFacade = MockService(AssembliesFacade);

    aiDesignationsFacade = MockService(AiDesignationsFacade, {
      onShowHideAISChedulesPreviewPanelClicked: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        CustomAssembliesApiService,
        { provide: DiscoverySearchService, useValue: discoverySearchService },
        { provide: ContentListManagerService, useValue: contentListManagerService },
        { provide: EstimateLineItemService, useValue: estimateLineItemService },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        { provide: AiDesignationsFacade, useValue: aiDesignationsFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CustomAssembliesApiService);
    expect(subject).toBeTruthy();
  });

  describe('getTopazItemsDetails', () => {
    it('should call getMultipleItemsDetails from DiscoverySearchService', () => {
      jest.spyOn(discoverySearchService, 'getMultipleItemsDetails');

      const subject = TestBed.inject(CustomAssembliesApiService);
      const itemIds = ['1', '2'];
      subject.getTopazItemsDetails(itemIds);
      expect(discoverySearchService.getMultipleItemsDetails).toHaveBeenCalledWith(itemIds);
    });
  });

  describe('getContentListItemsDetails', () => {
    it('should call getItem from ContentListManagerService', () => {
      let item = {
        id: '1',
        listId: '1',
        description: 'test',
        source: 'test',
        sourceIdentifier: '1',
        itemProps: [],
      };
      jest
        .spyOn(contentListManagerService, 'getItemsByIds')
        .mockReturnValue(of({ items: [item], itemCount: 1, requestedCount: 1, missingCount: 1 }));

      const subject = TestBed.inject(CustomAssembliesApiService);
      const itemIds = ['1'];
      subject.getContentListItemsDetails(itemIds).subscribe((contentItems) => {
        expect(contentItems.length).toBe(1);
        expect(contentItems[0]).toBe(item);
      });
      expect(contentListManagerService.getItemsByIds).toHaveBeenCalledWith(itemIds);
    });

    it('should call getItem from ContentListManagerService', () => {
      jest
        .spyOn(contentListManagerService, 'getItemsByIds')
        .mockReturnValue(of({ items: [], itemCount: 0, requestedCount: 0, missingCount: 0 }));

      const subject = TestBed.inject(CustomAssembliesApiService);
      const itemIds = ['1'];
      subject.getContentListItemsDetails(itemIds).subscribe((contentItems) => {
        expect(contentItems.length).toBe(0);
      });
      expect(contentListManagerService.getItemsByIds).toHaveBeenCalledWith(itemIds);
    });

    it('should call getItem from ContentListManagerService', () => {
      jest
        .spyOn(contentListManagerService, 'getItemsByIds')
        .mockReturnValue(of({ items: [], itemCount: 0, requestedCount: 0, missingCount: 0 }));

      const subject = TestBed.inject(CustomAssembliesApiService);
      const itemIds = ['1'];
      subject.getContentListItemsDetails(itemIds);
      expect(contentListManagerService.getItemsByIds).toHaveBeenCalledWith(itemIds);
    });

    it('shouldnot  call getItem from ContentListManagerService', () => {
      jest.spyOn(contentListManagerService, 'getItemsByIds');

      const subject = TestBed.inject(CustomAssembliesApiService);
      const itemIds = null;
      subject.getContentListItemsDetails(itemIds);
      expect(contentListManagerService.getItemsByIds).not.toHaveBeenCalled();
    });
  });

  describe('onShowHideAISChedulesPreviewPanelClicked', () => {
    it('should call onShowHideAISChedulesPreviewPanelClicked from AssembliesFacade', () => {
      const subject = TestBed.inject(CustomAssembliesApiService);
      subject.onShowHideAISChedulesPreviewPanelClicked();
      expect(aiDesignationsFacade.onShowHideAISChedulesPreviewPanelClicked).toHaveBeenCalled();
    });
  });

  describe('getTakeOffCount', () => {
    it('should call getTakeOffCount from EstimateLineItemService', () => {
      jest.spyOn(estimateLineItemService, 'getTakeOffCount');

      const subject = TestBed.inject(CustomAssembliesApiService);
      subject.getTakeOffCount('estimateId', 'itemId');
      expect(estimateLineItemService.getTakeOffCount).toHaveBeenCalledWith('estimateId', 'itemId');
    });
  });
});
