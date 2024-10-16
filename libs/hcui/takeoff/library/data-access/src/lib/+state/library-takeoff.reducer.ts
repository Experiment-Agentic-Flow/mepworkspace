import { ContentItemSize } from '@hcworkspace/data-models/estimate-models';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { DiscountOrigin, LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { createReducer, on } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import * as LibraryTakeoffAction from './library-takeoff.actions';

export const LIBRARY_TAKEOFF_FEATURE_KEY = 'libraryTakeoff';

export interface LibraryTakeoffState {
  contentCatalog: string | undefined;
  itemSize: string | undefined;
  installationType: string | undefined;
  material: string | undefined;
  color: string | undefined;
  finish: string | undefined;
  upc: string | undefined;
  availableSizes: ContentItemSize[];
  priceOrigin: PriceOrigin;
  discountOrigin: DiscountOrigin;
  discountMultiplier: number;
  unitPrice: number;
  laborOrigin: LaborOrigin;
  laborType: LaborUnits;
}

export const initialState: LibraryTakeoffState = {
  contentCatalog: undefined,
  itemSize: undefined,
  installationType: undefined,
  material: undefined,
  color: undefined,
  finish: undefined,
  upc: undefined,
  availableSizes: [],
  priceOrigin: null,
  discountOrigin: null,
  discountMultiplier: 1,
  unitPrice: 0,
  laborOrigin: null,
  laborType: null,
};

export interface LibraryTakeoffPartialState {
  readonly [LIBRARY_TAKEOFF_FEATURE_KEY]: LibraryTakeoffState;
}

export const libraryTakeoffReducer = createReducer(
  initialState,
  on(
    LibraryTakeoffAction.contentSelected,
    LibraryTakeoffAction.takeoffLibraryContent,
    LibraryTakeoffAction.takeoffRecommendedLibraryContent,
    (state, action) => ({
      ...state,
      contentCatalog: action.catalog,
    })
  ),

  on(LibraryTakeoffAction.contentDetailsLoaded, (state, action) => {
    let availableSizes = [];
    if (action.content.availableSizes?.length > 0) {
      availableSizes = cloneDeep(action.content.availableSizes);
    } else if (!!action.content.size?.trim()) {
      availableSizes = [
        { size: action.content.size, laborHours: action.content.laborHours, unitPrice: action.content.unitPrice },
      ];
    }

    return {
      ...state,
      availableSizes: availableSizes,
      itemSize: availableSizes.length === 1 ? availableSizes[0].size : undefined,
      installationType: action.content.installationType,
      material: action.content.material,
      color: action.content.color,
      finish: action.content.finish,
      upc: action.content.itemProps?.upc,
      discountMultiplier: action.content.discountMultiplier == null ? 1 : action.content.discountMultiplier,
      priceOrigin: action.content.priceOrigin,
      discountOrigin: action.content.discountOrigin,
      unitPrice: action.content.unitPrice,
      laborOrigin: action.content.laborOrigin,
      laborType: action.content.laborType,
    };
  }),
  on(LibraryTakeoffAction.sizeSelected, (state, action) => ({
    ...state,
    itemSize: action.size,
  }))
);
