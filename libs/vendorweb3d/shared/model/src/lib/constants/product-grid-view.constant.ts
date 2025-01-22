export const PRODUCT_GRID_ITEM_HEIGHT = 164;
export const PRODUCT_GRID_ITEM_WIDTH = 276;
export const GRID_ROWS = 3;

export const PADDING_LEFT_RANGE_BELOW_1920 = 64;
export const PADDING_LEFT_RANGE_1920_TO_2560 = 248;
export const PADDING_LEFT_RANGE_ABOVE_2560 = 420;
export const PADDING_RIGHT_RANGE_BELOW_1920 = 64;
export const PADDING_RIGHT_RANGE_1920_TO_2560 = 248;
export const PADDING_RIGHT_RANGE_ABOVE_2560 = 420;

export const CONTAINER_SCROLL_PADDING = 18;

export const WINDOW_MARGIN_BOTTOM = 72; // Some kind of footer

export const MIN_COLUMNS_COUNT = 3;
export const MAX_COLUMNS_COUNT = 5;

export const MIN_CARD_WIDTH = 276;
export const MAX_CARD_WIDTH = 372;
export const CARD_HEIGHT = 164;
export const LIST_ITEM_HEIGHT = 72;

export const SCREEN_WIDTH_1920 = 1920;
export const SCREEN_WIDTH_2560 = 2560;

export const BREAKPOINTS = {
  BELOW_1920: 'below1920',
  FROM_1920_TO_2560: '1920to2560',
  ABOVE_2560: 'above2560',
} as const;

export const STYLES = {
  [BREAKPOINTS.BELOW_1920]: {
    windowPaddingRight: PADDING_RIGHT_RANGE_BELOW_1920,
    windowPaddingLeft: PADDING_LEFT_RANGE_BELOW_1920,
  },
  [BREAKPOINTS.FROM_1920_TO_2560]: {
    windowPaddingRight: PADDING_RIGHT_RANGE_1920_TO_2560,
    windowPaddingLeft: PADDING_LEFT_RANGE_1920_TO_2560,
  },
  [BREAKPOINTS.ABOVE_2560]: {
    windowPaddingRight: PADDING_RIGHT_RANGE_ABOVE_2560,
    windowPaddingLeft: PADDING_LEFT_RANGE_ABOVE_2560,
  },
};
