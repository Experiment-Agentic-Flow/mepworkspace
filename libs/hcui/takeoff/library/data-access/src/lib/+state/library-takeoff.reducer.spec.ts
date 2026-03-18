import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { Action } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import { initialState, libraryTakeoffReducer, LibraryTakeoffState } from './library-takeoff.reducer';

describe('LibraryTakeoffReducer', () => {
  let state: LibraryTakeoffState;

  beforeEach(() => {
    state = cloneDeep(initialState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: 'unknown' };

      const result = libraryTakeoffReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('contentSelected', () => {
    [
      LibraryTakeoffAction.contentSelected,
      LibraryTakeoffAction.takeoffLibraryContent,
      LibraryTakeoffAction.takeoffRecommendedLibraryContent,
    ].forEach((testCaseAction) => {
      it('should set the catalog the content originates from', () => {
        const contentCatalog = 'catalog';
        const result = libraryTakeoffReducer(
          state,
          testCaseAction({ catalog: contentCatalog, itemId: '', annotationGroup: {} as AnnotationGroup })
        );

        expect(result.contentCatalog).toEqual(contentCatalog);
      });
    });
  });

  describe('contentDetailsLoaded', () => {
    const itemSizes = [
      { size: '1x1', unitPrice: 1, laborHours: 2 },
      { size: '2x2', unitPrice: 3, laborHours: 4 },
    ];

    it('should set the available sizes to match those loaded with the item', () => {
      const result = libraryTakeoffReducer(
        state,
        LibraryTakeoffAction.contentDetailsLoaded({ content: { availableSizes: itemSizes } } as any)
      );

      expect(result.availableSizes).toEqual(itemSizes);
      expect(result.availableSizes).not.toBe(itemSizes);
    });

    it('should set the available sizes to contain a single size when no available sizes exist were loaded with the item', () => {
      const result = libraryTakeoffReducer(
        state,
        LibraryTakeoffAction.contentDetailsLoaded({ content: { size: '1x1', laborHours: 1, unitPrice: 2 } } as any)
      );

      expect(result.availableSizes).toEqual([{ size: '1x1', laborHours: 1, unitPrice: 2 }]);
    });

    it('should clear the current item size when more than one available size exists for the item', () => {
      state.itemSize = '1x1';
      const result = libraryTakeoffReducer(
        state,
        LibraryTakeoffAction.contentDetailsLoaded({ content: { availableSizes: itemSizes } } as any)
      );

      expect(result.itemSize).toBeUndefined();
    });

    it('should set the the current item size to be that of the single available size when only one size exists', () => {
      const result = libraryTakeoffReducer(
        state,
        LibraryTakeoffAction.contentDetailsLoaded({
          content: { availableSizes: [{ size: '1x1', unitPrice: 1, laborHours: 2 }] },
        } as any)
      );

      expect(result.itemSize).toEqual('1x1');
    });

    it('should set the installation type', () => {
      const installationType = 'type';
      const result = libraryTakeoffReducer(
        state,
        LibraryTakeoffAction.contentDetailsLoaded({ content: { installationType: installationType } } as any)
      );

      expect(result.installationType).toEqual(installationType);
    });

    it('should set the material', () => {
      const material = 'material';
      const result = libraryTakeoffReducer(
        state,
        LibraryTakeoffAction.contentDetailsLoaded({ content: { material: material } } as any)
      );

      expect(result.material).toEqual(material);
    });

    it('should fall back to materialName when material is not provided', () => {
      const materialName = 'material';
      const result = libraryTakeoffReducer(
        state,
        LibraryTakeoffAction.contentDetailsLoaded({ content: { material: materialName } } as any)
      );

      expect(result.material).toEqual(materialName);
    });

    it('should set the color', () => {
      const color = 'color';
      const result = libraryTakeoffReducer(
        state,
        LibraryTakeoffAction.contentDetailsLoaded({ content: { color: color } } as any)
      );

      expect(result.color).toEqual(color);
    });

    it('should set the finish', () => {
      const finish = 'finish';
      const result = libraryTakeoffReducer(
        state,
        LibraryTakeoffAction.contentDetailsLoaded({ content: { finish: finish } } as any)
      );

      expect(result.finish).toEqual(finish);
    });

    it('should set the upc', () => {
      const upc = 'upc';
      const result = libraryTakeoffReducer(
        state,
        LibraryTakeoffAction.contentDetailsLoaded({ content: { itemProps: { upc: upc } } } as any)
      );

      expect(result.upc).toEqual(upc);
    });

    it('should set the tsi', () => {
      const tsi = 'tsi';
      const result = libraryTakeoffReducer(
        state,
        LibraryTakeoffAction.contentDetailsLoaded({ content: { itemProps: { tsi: tsi } } } as any)
      );

      expect(result.tsi).toEqual(tsi);
    });

    [0, 1, 0.5].forEach((discountMultiplier) => {
      it('should set discount multiplier', () => {
        const content = { discountMultiplier } as ContentItem;

        const result = libraryTakeoffReducer(state, LibraryTakeoffAction.contentDetailsLoaded({ content }));

        expect(result.discountMultiplier).toEqual(discountMultiplier);
      });
    });

    [null, undefined].forEach((discountMultiplier) => {
      it('should set discount multiplier to 1 when discount multiplier was not set', () => {
        const content = { discountMultiplier } as ContentItem;

        const result = libraryTakeoffReducer(state, LibraryTakeoffAction.contentDetailsLoaded({ content }));

        expect(result.discountMultiplier).toEqual(1);
      });
    });

    it('should set priceOrigin', () => {
      const content = { priceOrigin: PriceOrigin.CompanyDefined } as ContentItem;

      const result = libraryTakeoffReducer(state, LibraryTakeoffAction.contentDetailsLoaded({ content }));

      expect(result.priceOrigin).toEqual(PriceOrigin.CompanyDefined);
    });

    it('should set unitPrice', () => {
      const content = { unitPrice: 20 } as ContentItem;

      const result = libraryTakeoffReducer(state, LibraryTakeoffAction.contentDetailsLoaded({ content }));

      expect(result.unitPrice).toEqual(20);
    });

    it('should set laborOrigin', () => {
      const content = { laborOrigin: LaborOrigin.Trimble } as ContentItem;

      const result = libraryTakeoffReducer(state, LibraryTakeoffAction.contentDetailsLoaded({ content }));

      expect(result.laborOrigin).toEqual(LaborOrigin.Trimble);
    });

    it('should set laborType', () => {
      const content = { laborType: LaborUnits.TrimbleLabor } as ContentItem;

      const result = libraryTakeoffReducer(state, LibraryTakeoffAction.contentDetailsLoaded({ content }));

      expect(result.laborType).toEqual(LaborUnits.TrimbleLabor);
    });
  });

  describe('sizeSelected', () => {
    it('should set the item size', () => {
      const expectedSize = '1x1';
      const result = libraryTakeoffReducer(state, LibraryTakeoffAction.sizeSelected({ size: expectedSize }));

      expect(result.itemSize).toEqual(expectedSize);
    });
  });
});
