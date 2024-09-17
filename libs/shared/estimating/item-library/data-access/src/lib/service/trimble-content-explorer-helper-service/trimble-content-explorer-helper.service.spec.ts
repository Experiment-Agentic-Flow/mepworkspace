import { TestBed } from '@angular/core/testing';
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
import { TrimbleContentExplorerHelperService } from './trimble-content-explorer-helper.service';
import { LaborValues } from '@hcworkspace/shared/content/provider/model';

describe('Service: RegionsIndustriesHelper', () => {
  let service: TrimbleContentExplorerHelperService;

  const discoveryItem: DiscoveryItem = {
    id: '548730',
    itemDescription: 'testItem',
    laborHours: 30,
    unitPrice: 50,
  } as DiscoveryItem;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TrimbleContentExplorerHelperService],
    });
    service = TestBed.inject(TrimbleContentExplorerHelperService);
  });

  it('should be created', () => {
    const subject = TestBed.inject(TrimbleContentExplorerHelperService);
    expect(subject).toBeTruthy();
  });
});
