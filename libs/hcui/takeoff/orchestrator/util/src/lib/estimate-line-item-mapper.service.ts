import { Injectable } from '@angular/core';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { mapToEstimateLineItem as mapToEstimateLineItemFunc } from './estimate-line-item.mapper';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemMapperService {
  mapToEstimateLineItem(
    takeoff: ActiveTakeoff,
    drawing: Drawing,
    estimateId: string,
    estimateLineItem: Partial<EstimateLineItem>
  ): Partial<EstimateLineItem> {
    return mapToEstimateLineItemFunc(takeoff, drawing, estimateId, estimateLineItem);
  }
}
