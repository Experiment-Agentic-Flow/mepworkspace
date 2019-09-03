/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { Manufacturer } from '@contentselectorworkspacenew/shared/data-access-msds';
import { Product } from 'libs/ps/util/src/lib/models/product';

export const loadManufacturersSuccess = createAction(
  '[Filters] Load manufacturers Success',
  props<{ manufacturers: Manufacturer[] }>()
);

export const loadDiametersSuccess = createAction(
  '[Filters] Load diameters Success',
  props<{ diameters: number[] }>()
);

export const loadProductsSuccess = createAction(
  '[ProductList] Load products Success',
  props<{ products: Product[] }>()
);

export const changeCategory = createAction(
  '[Filters] ChangeCategory',
  props<{ newCategory: string }>()
);

export const changeManufacturers = createAction(
  '[Filters] ChangeManufacturers',
  props<{ newManufacturers: string[] }>()
);

export const changeDiameter = createAction(
  '[Filters] ChangeDiameter',
  props<{ newDiameter: number }>()
);

export const foundTrimbleId = createAction(
  '[TrimbleId] Found Trimble ID',
  props<{ trimbleId: string }>()
);
