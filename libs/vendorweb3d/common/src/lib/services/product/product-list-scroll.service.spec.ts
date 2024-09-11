import { TestBed } from '@angular/core/testing';
import { ProductListScrollService } from './product-list-scroll.service';

describe('ProductListScrollService', () => {
  let service: ProductListScrollService;

  const ITEM_HEIGHT = 100;
  const ITEM_WIDTH = 50;
  const ITEMS_PER_ROW = 5;
  const COLUMN_COUNT = 10;
  const MARGIN = 10;
  const ITEMS_LENGTH = 100;
  const RANGE_START = 150;
  const RANGE_END = 350;
  const INDEX = 12;
  const COL = 3;
  const ROW = 2;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductListScrollService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with correct values', () => {
    service.init(ITEM_HEIGHT, ITEM_WIDTH, ITEMS_PER_ROW, COLUMN_COUNT, MARGIN, ITEMS_LENGTH);
    expect(service['itemHeight']).toBe(ITEM_HEIGHT);
    expect(service['itemWidth']).toBe(ITEM_WIDTH);
    expect(service['columns']).toBe(ITEMS_PER_ROW);
    expect(service['rows']).toBe(COLUMN_COUNT);
    expect(service['margin']).toBe(MARGIN);
    expect(service['itemsLength']).toBe(ITEMS_LENGTH);
  });

  it('should return correct end index', () => {
    service.init(ITEM_HEIGHT, ITEM_WIDTH, ITEMS_PER_ROW, COLUMN_COUNT, MARGIN, ITEMS_LENGTH);
    const endIndex = service.getEndIndex(RANGE_END);
    expect(endIndex).toBe(Math.ceil(RANGE_END / ITEM_HEIGHT) * ITEMS_PER_ROW);
  });

  it('should return correct start index', () => {
    service.init(ITEM_HEIGHT, ITEM_WIDTH, ITEMS_PER_ROW, COLUMN_COUNT, MARGIN, ITEMS_LENGTH);
    const startIndex = service.getStartIndex(RANGE_START);
    expect(startIndex).toBe(Math.floor(RANGE_START / ITEM_HEIGHT) * ITEMS_PER_ROW);
  });

  it('should return correct container width', () => {
    service.init(ITEM_HEIGHT, ITEM_WIDTH, ITEMS_PER_ROW, COLUMN_COUNT, MARGIN, ITEMS_LENGTH);
    const containerWidth = service.getContainerWidth();
    expect(containerWidth).toBe((ITEM_WIDTH * ITEMS_PER_ROW) + ((ITEMS_PER_ROW - 1) * MARGIN) + 3);
  });

  it('should return correct container height', () => {
    service.init(ITEM_HEIGHT, ITEM_WIDTH, ITEMS_PER_ROW, COLUMN_COUNT, MARGIN, ITEMS_LENGTH);
    const containerHeight = service.getContainerHeight();
    expect(containerHeight).toBe((ITEM_HEIGHT * COLUMN_COUNT) + (COLUMN_COUNT - 1) * MARGIN);
  });

  it('should return correct total height', () => {
    service.init(ITEM_HEIGHT, ITEM_WIDTH, ITEMS_PER_ROW, COLUMN_COUNT, MARGIN, ITEMS_LENGTH);
    const totalHeight = service.getTotalHeight();
    expect(totalHeight).toBe((ITEMS_LENGTH / ITEMS_PER_ROW) * ITEM_HEIGHT);
  });

  it('should return correct offset left', () => {
    service.init(ITEM_HEIGHT, ITEM_WIDTH, ITEMS_PER_ROW, COLUMN_COUNT, MARGIN, ITEMS_LENGTH);
    const offsetLeft = service.getOffsetLeft(COL);
    const expectedOffsetLeft = (ITEM_WIDTH * COL) + (MARGIN * COL);
    expect(offsetLeft).toBe(expectedOffsetLeft);
  });

  it('should return correct offset left when col is 0', () => {
    service.init(ITEM_HEIGHT, ITEM_WIDTH, ITEMS_PER_ROW, COLUMN_COUNT, MARGIN, ITEMS_LENGTH);
    const offsetLeft = service.getOffsetLeft(0);
    expect(offsetLeft).toBe(0);
  });

  it('should return correct offset top', () => {
    service.init(ITEM_HEIGHT, ITEM_WIDTH, ITEMS_PER_ROW, COLUMN_COUNT, MARGIN, ITEMS_LENGTH);
    const offsetTop = service.getOffsetTop(ROW);
    expect(offsetTop).toBe(ROW * (ITEM_HEIGHT + MARGIN));
  });

  it('should return correct row', () => {
    service.init(ITEM_HEIGHT, ITEM_WIDTH, ITEMS_PER_ROW, COLUMN_COUNT, MARGIN, ITEMS_LENGTH);
    const row = service.getRow(INDEX);
    expect(row).toBe(Math.floor(INDEX / ITEMS_PER_ROW));
  });

  it('should return correct col', () => {
    service.init(ITEM_HEIGHT, ITEM_WIDTH, ITEMS_PER_ROW, COLUMN_COUNT, MARGIN, ITEMS_LENGTH);
    const col = service.getCol(INDEX);
    expect(col).toBe(INDEX % ITEMS_PER_ROW);
  });

  it('should return correct end index when rangeEnd is exactly divisible by itemHeight', () => {
    service.init(ITEM_HEIGHT, ITEM_WIDTH, ITEMS_PER_ROW, COLUMN_COUNT, MARGIN, ITEMS_LENGTH);
    const endIndex = service.getEndIndex(ITEM_HEIGHT * 3);
    expect(endIndex).toBe(ITEMS_PER_ROW * 3);
  });

  it('should return correct start index when rangeStart is exactly divisible by itemHeight', () => {
    service.init(ITEM_HEIGHT, ITEM_WIDTH, ITEMS_PER_ROW, COLUMN_COUNT, MARGIN, ITEMS_LENGTH);
    const startIndex = service.getStartIndex(ITEM_HEIGHT * 2);
    expect(startIndex).toBe(ITEMS_PER_ROW * 2);
  });
});
