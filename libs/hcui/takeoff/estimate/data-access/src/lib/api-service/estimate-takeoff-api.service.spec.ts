import { TestBed } from '@angular/core/testing';

import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { MockService } from 'ng-mocks';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { of } from 'rxjs';
import { EstimateTakeoffApiService } from './estimate-takeoff-api.service';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('EstimateTakeoffApiService', () => {
  let estimateTakeoffFacade: EstimateTakeoffFacade;

  beforeEach(() => {
    estimateTakeoffFacade = MockService(EstimateTakeoffFacade, {
      linkAnnotation$: of({
        selectedLineItemId: '1',
        itemDescription: 'test',
        lineItemType: AnnotationGroupType.areaTakeoff,
      }),
      toggleTakeoff$: of({ toggleTakeoff: true }),
      selectedItems$: of([]),
      selectedTypical$: of(undefined),
      setDeselectedItems: jest.fn(),
    });
    TestBed.configureTestingModule({
      providers: [EstimateTakeoffApiService, { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacade }],
    });
  });

  describe('linkAnnotation$', () => {
    it('should return the selected line item id, item description and line item type', () => {
      const api = TestBed.inject(EstimateTakeoffApiService);
      expect(api.linkAnnotation$).toBe(estimateTakeoffFacade.linkAnnotation$);
    });
  });

  describe('toggleTakeoff$', () => {
    it('should return the toggle takeoff status', () => {
      const api = TestBed.inject(EstimateTakeoffApiService);
      expect(api.toggleTakeoff$).toBe(estimateTakeoffFacade.toggleTakeoff$);
    });
  });

  describe('selectedItems$', () => {
    it('should return the selected items from facade', () => {
      const api = TestBed.inject(EstimateTakeoffApiService);
      expect(api.selectedItems$).toBe(estimateTakeoffFacade.selectedItems$);
    });
  });

  describe('selectedTypical$', () => {
    it('should return the selected typical from facade', () => {
      const api = TestBed.inject(EstimateTakeoffApiService);
      expect(api.selectedTypical$).toBe(estimateTakeoffFacade.selectedTypical$);
    });
  });

  describe('setDeselectedItems', () => {
    it('should call setDeselectedItems on estimateTakeoffFacade with the provided items', () => {
      const mockItems: EstimateLineItem[] = [{ id: 'id1' } as EstimateLineItem, { id: 'id2' } as EstimateLineItem];
      const api = TestBed.inject(EstimateTakeoffApiService);

      api.setDeselectedItems(mockItems);

      expect(estimateTakeoffFacade.setDeselectedItems).toHaveBeenCalledWith(mockItems);
    });
  });
});
