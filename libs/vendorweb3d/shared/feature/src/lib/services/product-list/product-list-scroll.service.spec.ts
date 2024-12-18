import { TestBed } from '@angular/core/testing';
import { ProductListScrollService } from '../../../../../feature/src/lib/services/product-list/product-list-scroll.service';
import { ProductCardConfig } from '@hcworkspace/vendorweb3d/shared/model';
import { LIST_COLUMN_COUNT } from '@hcworkspace/vendorweb3d/search/model';

describe('ProductListScrollService', () => {
  let service: ProductListScrollService;

  const PER_PAGE = 100;
  const ITEM_HEIGHT = 100;
  const ITEM_WIDTH = 50;
  const COLUMNS = 3;
  const ROWS = 10;
  const MARGIN = 10;
  const SCROLL_PADDING = 20;
  const CONFIG: ProductCardConfig = {
    perPage: PER_PAGE,
    itemHeight: ITEM_HEIGHT,
    itemWidth: ITEM_WIDTH,
    rows: ROWS,
    margin: MARGIN,
  };
  const GRID_COLUMN_COUNT_THREE = 3;

  const ITEMS_LENGTH = 100;
  const RANGE_START = 150;
  const RANGE_END = 350;
  const INDEX = 12;
  const COL = 3;
  const ROW = 2;
  const CONTAINER_WIDTH = 800;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductListScrollService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with correct values', () => {
    service.init(CONFIG, ITEMS_LENGTH, GRID_COLUMN_COUNT_THREE);
    expect(service['itemHeight']).toBe(ITEM_HEIGHT + MARGIN);
    expect(service['itemWidth']).toBe(ITEM_WIDTH);
    expect(service['columns']).toBe(COLUMNS);
    expect(service['rows']).toBe(ROWS);
    expect(service['margin']).toBe(MARGIN);
    expect(service['itemsLength']).toBe(ITEMS_LENGTH);
  });

  it('should return correct end index', () => {
    service.init(CONFIG, ITEMS_LENGTH, GRID_COLUMN_COUNT_THREE);
    const endIndex = service.getEndIndex(RANGE_END);
    expect(endIndex).toBe(Math.ceil(RANGE_END / ITEM_HEIGHT) * COLUMNS);
  });

  it('should return correct start index', () => {
    service.init(CONFIG, ITEMS_LENGTH, GRID_COLUMN_COUNT_THREE);
    const startIndex = service.getStartIndex(RANGE_START);
    expect(startIndex).toBe(Math.floor(RANGE_START / ITEM_HEIGHT) * COLUMNS);
  });

  it('should return correct end index for list view', () => {
    service.init(CONFIG, ITEMS_LENGTH, LIST_COLUMN_COUNT);
    const endIndex = service.getEndIndex(RANGE_END);
    expect(endIndex).toBe(Math.ceil(RANGE_END / ITEM_HEIGHT));
  });

  it('should return correct start index for list view', () => {
    service.init(CONFIG, ITEMS_LENGTH, LIST_COLUMN_COUNT);
    const startIndex = service.getStartIndex(RANGE_START);
    expect(startIndex).toBe(Math.floor(RANGE_START / ITEM_HEIGHT));
  });

  it('should return correct container width', () => {
    service.init(CONFIG, ITEMS_LENGTH, GRID_COLUMN_COUNT_THREE);
    const containerWidth = service.getContainerWidth(SCROLL_PADDING, CONTAINER_WIDTH);
    expect(containerWidth).toBe(CONTAINER_WIDTH + SCROLL_PADDING);
  });

  it('should return correct container height', () => {
    service.init(CONFIG, ITEMS_LENGTH, GRID_COLUMN_COUNT_THREE);
    const containerHeight = service.getContainerHeight();
    expect(containerHeight).toBe((ITEM_HEIGHT + MARGIN) * ROWS + (ROWS - 1));
  });

  it('should return correct total height', () => {
    service.init(CONFIG, ITEMS_LENGTH, GRID_COLUMN_COUNT_THREE);
    const totalHeight = service.getTotalHeight();
    expect(totalHeight).toBe((ITEMS_LENGTH / COLUMNS) * (ITEM_HEIGHT + MARGIN));
  });

  it('should return correct total height for list view', () => {
    service.init(CONFIG, ITEMS_LENGTH, LIST_COLUMN_COUNT);
    const totalHeight = service.getTotalHeight();
    const expectedHeight = ITEMS_LENGTH * (ITEM_HEIGHT + MARGIN);
    expect(totalHeight).toBe(expectedHeight);
  });

  it('should return correct offset left', () => {
    service.init(CONFIG, ITEMS_LENGTH, GRID_COLUMN_COUNT_THREE);
    const offsetLeft = service.getOffsetLeft(COL);
    const expectedOffsetLeft = ITEM_WIDTH * COL + MARGIN * COL;
    expect(offsetLeft).toBe(expectedOffsetLeft);
  });

  it('should return offset left as 0 for list view', () => {
    service.init(CONFIG, ITEMS_LENGTH, LIST_COLUMN_COUNT);
    const offsetLeft = service.getOffsetLeft(COL);
    expect(offsetLeft).toBe(0);
  });

  it('should return correct offset left when col is 0', () => {
    service.init(CONFIG, ITEMS_LENGTH, GRID_COLUMN_COUNT_THREE);
    const offsetLeft = service.getOffsetLeft(0);
    expect(offsetLeft).toBe(0);
  });

  it('should return correct offset top', () => {
    service.init(CONFIG, ITEMS_LENGTH, GRID_COLUMN_COUNT_THREE);
    const offsetTop = service.getOffsetTop(ROW);
    expect(offsetTop).toBe(ROW * (ITEM_HEIGHT + MARGIN));
  });

  it('should return correct row', () => {
    service.init(CONFIG, ITEMS_LENGTH, GRID_COLUMN_COUNT_THREE);
    const row = service.getRow(INDEX);
    expect(row).toBe(Math.floor(INDEX / COLUMNS));
  });

  it('should return correct col', () => {
    service.init(CONFIG, ITEMS_LENGTH, GRID_COLUMN_COUNT_THREE);
    const col = service.getCol(INDEX);
    expect(col).toBe(INDEX % COLUMNS);
  });

  it('should return correct end index when rangeEnd is exactly divisible by itemHeight', () => {
    service.init(CONFIG, ITEMS_LENGTH, GRID_COLUMN_COUNT_THREE);
    const endIndex = service.getEndIndex(ITEM_HEIGHT * 3);
    expect(endIndex).toBe(COLUMNS * 3);
  });

  it('should return correct start index when rangeStart is exactly divisible by itemHeight', () => {
    service.init(CONFIG, ITEMS_LENGTH, GRID_COLUMN_COUNT_THREE);
    const startIndex = service.getStartIndex((ITEM_HEIGHT + MARGIN) * 2);
    expect(startIndex).toBe(COLUMNS * 2);
  });
});
