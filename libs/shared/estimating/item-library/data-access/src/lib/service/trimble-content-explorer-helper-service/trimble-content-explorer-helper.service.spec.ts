import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { CalculationBaseType, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { AssemblyItemUi, ItemSourceType, MeasureType } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { DiscountOrigin, LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import {
  ExtendedDiscoveryItem,
  TrimbleContentListItem,
  TrimbleContentProps,
} from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { TrimbleContentExplorerFacade } from '../../+state/trimble-content-explorer/trimble-content-explorer.facade';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TrimbleContentExplorerHelperService } from './trimble-content-explorer-helper.service';

describe('Service: RegionsIndustriesHelper', () => {
  let service: TrimbleContentExplorerHelperService;
  let trimbleContentExplorerFacade: TrimbleContentExplorerFacade;

  const discoveryItem: DiscoveryItem = {
    id: '548730',
    itemDescription: 'testItem',
    laborHours: 30,
    unitPrice: 50,
  } as DiscoveryItem;

  beforeEach(() => {
    trimbleContentExplorerFacade = MockService(TrimbleContentExplorerFacade, {
      getExtendedData: () => EMPTY,
      extendedDataLoadedSuccessfully$: of(true),
    });
    trimbleContentExplorerFacade.extendedData$ = of([
      {
        id: '21757',
        itemProps: {
          discountMultiplier: 20,
          netPrice: 75,
          customLabor: 6,
        },
      },
      {
        id: '242756',
        itemProps: {
          discountMultiplier: 2,
          customLabor: 1,
        },
      },
    ] as TrimbleContentListItem[]);
    TestBed.configureTestingModule({
      providers: [
        TrimbleContentExplorerHelperService,
        { provide: TrimbleContentExplorerFacade, useValue: trimbleContentExplorerFacade },
      ],
    });
    service = TestBed.inject(TrimbleContentExplorerHelperService);
  });

  it('should be created', () => {
    const subject = TestBed.inject(TrimbleContentExplorerHelperService);
    expect(subject).toBeTruthy();
  });


});
