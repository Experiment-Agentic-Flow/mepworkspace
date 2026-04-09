import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as CoreTakeoffAction from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Action } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import * as createCustomItemDetailActions from './create-custom-item-detail/create-custom-item-detail.actions';
import { CustomItemsTakeoffState, customItemsTakeoffReducer, initialState } from './custom-items-takeoff.reducer';
import * as CustomItemsTakeoffSearchActions from './containers/custom-items-takeoff-search/custom-items-takeoff-search.actions';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';

describe('CustomItemsTakeoffReducer', () => {
  let state: CustomItemsTakeoffState;

  beforeEach(() => {
    state = cloneDeep(initialState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: 'unknown' };

      const result = customItemsTakeoffReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('contentSelected', () => {
    [ItemMeasureType.Count, ItemMeasureType.Length].forEach((itemMeasurementType) => {
      it('should set the catalog and sizeString from the current content being taken off and isDisplayTakeoffCustomItemPanel on true', () => {
        const content = {
          catalog: Catalog.Custom,
          itemId: 'itemId',
          catalogNumber: 'cat-no',
          itemDescription: 'assembly',
          measureType: itemMeasurementType,
          manufacturer: 'Trimble',
          sizeString: '1x2x3',
        } as EstimateLineItem;

        const result = customItemsTakeoffReducer(state, CustomItemsTakeoffSearchActions.contentSelected({ content }));

        expect(result.contentCatalog).toEqual(Catalog.Custom);
        expect(result.contentSize).toEqual('1x2x3');
        expect(result.isDisplayTakeoffCustomItemPanel).toEqual(true);
      });
    });
  });

  describe('recommendedContentSelected', () => {
    [ItemMeasureType.Count, ItemMeasureType.Length].forEach((itemMeasurementType) => {
      it('should set the catalog and sizeString from the current content being taken off and isDisplayTakeoffCustomItemPanel on true', () => {
        const content = {
          catalog: Catalog.Custom,
          itemId: 'itemId',
          catalogNumber: 'cat-no',
          itemDescription: 'assembly',
          measureType: itemMeasurementType,
          manufacturer: 'Trimble',
          sizeString: '1x2x3',
        } as EstimateLineItem;

        const annotationGroup = {
          id: 'id',
          annotations: [<Annotation>{ id: '111', type: 'circle' }],
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          estimateLineItemId: 'estimateLineItemId',
        } as AnnotationGroup;

        const annotationCount = annotationGroup?.annotations.length;

        const result = customItemsTakeoffReducer(
          state,
          CustomItemsTakeoffAction.recommendedContentSelected({ content, annotationCount })
        );

        expect(result.contentCatalog).toEqual(Catalog.Custom);
        expect(result.contentSize).toEqual('1x2x3');
        expect(result.isDisplayTakeoffCustomItemPanel).toEqual(true);
      });
    });
  });

  describe('createCustomItem', () => {
    it('should set the catalog  Custom  and isDisplayCreateCustomItemPanel on true', () => {
      const result = customItemsTakeoffReducer(state, CustomItemsTakeoffSearchActions.createCustomItem());

      expect(result.contentCatalog).toEqual('Custom');
      expect(result.isDisplayCreateCustomItemPanel).toEqual(true);
      expect(result.contentCatalog).toEqual(Catalog.Custom);
    });
  });

  describe('takeoffPanelCancelled', () => {
    it('should reset isDisplayTakeoffCustomItemPanel and isDisplayCreateCustomItemPanel to false', () => {
      const result = customItemsTakeoffReducer(state, CoreTakeoffAction.panelCancelled());

      expect(result.isDisplayTakeoffCustomItemPanel).toEqual(false);
      expect(result.isDisplayCreateCustomItemPanel).toEqual(false);
    });
  });

  describe('takeoffPanelClosed', () => {
    it('should reset isDisplayTakeoffCustomItemPanel and isDisplayCreateCustomItemPanel to false', () => {
      const result = customItemsTakeoffReducer(state, CoreTakeoffAction.panelClosed());

      expect(result.isDisplayTakeoffCustomItemPanel).toEqual(false);
      expect(result.isDisplayCreateCustomItemPanel).toEqual(false);
    });
  });

  describe('updateSizeDimensions', () => {
    it('should set the size dimensions', () => {
      const sizeDimensions: string[] = ['12', '2', 'dim'];
      const result = customItemsTakeoffReducer(
        state,
        createCustomItemDetailActions.updateSizeDimensions({ sizeDimensions })
      );

      expect(result.sizeDimensions).toEqual(sizeDimensions);
    });

    [
      { sizeDimensions: [], expectedResult: '' },
      { sizeDimensions: ["12'"], expectedResult: "12'" },
      { sizeDimensions: ["12'", '2'], expectedResult: "12'x2" },
      { sizeDimensions: ["12'", '2', 'dim'], expectedResult: "12'x2xdim" },
    ].forEach(({ sizeDimensions, expectedResult }) => {
      it('should set the content size string', () => {
        const result = customItemsTakeoffReducer(
          state,
          createCustomItemDetailActions.updateSizeDimensions({ sizeDimensions })
        );

        expect(result.contentSize).toEqual(expectedResult);
      });
    });
  });

  describe('takeoffCommitSuccess', () => {
    it('should reset isDisplayTakeoffCustomItemPanel and isDisplayCreateCustomItemPanel to false', () => {
      const result = customItemsTakeoffReducer(state, TakeoffActions.CoreTakeoffAction.takeoffCommitSuccess());

      expect(result.isDisplayTakeoffCustomItemPanel).toEqual(false);
      expect(result.isDisplayCreateCustomItemPanel).toEqual(false);
    });
  });

  describe('takeoffEditSuccess', () => {
    it('should reset isDisplayTakeoffCustomItemPanel and isDisplayCreateCustomItemPanel to false', () => {
      const result = customItemsTakeoffReducer(
        state,
        TakeoffActions.CoreTakeoffAction.takeoffEditSuccess({ id: 'takeoff-123', description: 'desc' })
      );
      expect(result.isDisplayTakeoffCustomItemPanel).toEqual(false);
      expect(result.isDisplayCreateCustomItemPanel).toEqual(false);
    });
  });
});
