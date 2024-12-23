import {
  DEFAULT_RECORD_COUNT,
  MARGIN,
  PRODUCT_GRID_ITEM_HEIGHT,
  PRODUCT_GRID_ITEM_WIDTH,
  ProductCardConfig,
  GRID_ROWS,
} from '@hcworkspace/vendorweb3d/shared/model';

export const PRODUCT_GRID_VIEW_SEARCH_CONFIG: ProductCardConfig = {
  perPage: DEFAULT_RECORD_COUNT,
  itemHeight: PRODUCT_GRID_ITEM_HEIGHT,
  itemWidth: PRODUCT_GRID_ITEM_WIDTH,
  rows: GRID_ROWS,
  margin: MARGIN,
};
