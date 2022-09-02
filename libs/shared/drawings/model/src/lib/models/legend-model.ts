export interface Legend {
  position: LegendPosition;
  active: boolean;
  sortItem: SortItem;
}

export interface LegendPosition {
  top: number;
  left: number;
  angle: number;
  scaleX: number;
  scaleY: number;
}

export interface SortItem {
  direction: SORT_DIRECTION;
  property: string;
}

export enum SORT_DIRECTION {
  Ascending = 'Ascending',
  Descending = 'Descending',
}
