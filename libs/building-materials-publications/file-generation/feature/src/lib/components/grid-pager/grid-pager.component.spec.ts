import { ComponentFixture, fakeAsync, flushMicrotasks, TestBed } from '@angular/core/testing';
import { GridPagerComponent } from './grid-pager.component';

describe('GridPagerComponent', () => {
  let fixture: ComponentFixture<GridPagerComponent>;
  let component: GridPagerComponent;

  const createComponent = () => {
    fixture = TestBed.createComponent(GridPagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [GridPagerComponent],
    }).compileComponents();
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('pagedItems', () => {
    it('should return empty array when items is empty', () => {
      createComponent();

      expect(component.pagedItems()).toEqual([]);
    });

    it('should return first page slice when items are provided', () => {
      createComponent();
      const items = Array.from({ length: 25 }, (_, i) => i);
      fixture.componentRef.setInput('items', items);

      expect(component.pagedItems()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    });

    it('should return correct slice for second page', () => {
      createComponent();
      const items = Array.from({ length: 25 }, (_, i) => i);
      fixture.componentRef.setInput('items', items);
      (component as any).currentPage.set(2);

      expect(component.pagedItems()).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
    });

    it('should return partial slice on last page', () => {
      createComponent();
      const items = Array.from({ length: 25 }, (_, i) => i);
      fixture.componentRef.setInput('items', items);
      (component as any).currentPage.set(3);

      expect(component.pagedItems()).toEqual([20, 21, 22, 23, 24]);
    });
  });

  describe('currentPage', () => {
    it('should initialize to 1', () => {
      createComponent();

      expect((component as any).currentPage()).toBe(1);
    });

    it('should stay on page 1 when items update while on page 1', () => {
      createComponent();
      fixture.componentRef.setInput('items', Array.from({ length: 11 }, (_, i) => i));

      fixture.componentRef.setInput('items', [1, 2, 3]);

      expect((component as any).currentPage()).toBe(1);
    });

    it('should preserve current page when items update and page is still valid', () => {
      createComponent();
      fixture.componentRef.setInput('items', Array.from({ length: 30 }, (_, i) => i));
      (component as any).currentPage.set(2);

      fixture.componentRef.setInput('items', Array.from({ length: 35 }, (_, i) => i));

      expect((component as any).currentPage()).toBe(2);
    });

    it('should clamp to last page when items shrink below current page', () => {
      createComponent();
      fixture.componentRef.setInput('items', Array.from({ length: 30 }, (_, i) => i));
      (component as any).currentPage.set(3);

      fixture.componentRef.setInput('items', Array.from({ length: 15 }, (_, i) => i));

      expect((component as any).currentPage()).toBe(2);
    });
  });

  describe('pageSize', () => {
    it('should initialize to first pageSizeOption', () => {
      createComponent();

      expect((component as any).pageSize()).toBe(10);
    });

    it('should default to 10 when initialized with empty pageSizeOptions', () => {
      fixture = TestBed.createComponent(GridPagerComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('pageSizeOptions', []);
      fixture.detectChanges();

      expect((component as any).pageSize()).toBe(10);
    });

    it('should preserve current page size when it exists in new options', () => {
      createComponent();
      (component as any).pageSize.set(25);

      fixture.componentRef.setInput('pageSizeOptions', [10, 25, 50]);

      expect((component as any).pageSize()).toBe(25);
    });

    it('should reset to first option when current size is not in new options', () => {
      createComponent();
      (component as any).pageSize.set(50);

      fixture.componentRef.setInput('pageSizeOptions', [10, 25]);

      expect((component as any).pageSize()).toBe(10);
    });

    it('should default to 10 when new options are empty', () => {
      createComponent();

      fixture.componentRef.setInput('pageSizeOptions', []);

      expect((component as any).pageSize()).toBe(10);
    });
  });

  describe('totalCount', () => {
    it('should return 0 when items is empty', () => {
      createComponent();

      expect((component as any).totalCount()).toBe(0);
    });

    it('should return the length of items', () => {
      createComponent();
      fixture.componentRef.setInput('items', [1, 2, 3]);

      expect((component as any).totalCount()).toBe(3);
    });
  });

  describe('totalPages', () => {
    it('should return 1 when items is empty', () => {
      createComponent();

      expect((component as any).totalPages()).toBe(1);
    });

    it('should return correct total pages when items fill exact pages', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 20 }, (_, i) => i)
      );

      expect((component as any).totalPages()).toBe(2);
    });

    it('should round up for a partial last page', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 25 }, (_, i) => i)
      );

      expect((component as any).totalPages()).toBe(3);
    });
  });

  describe('startRecord', () => {
    it('should return 0 when items is empty', () => {
      createComponent();

      expect((component as any).startRecord()).toBe(0);
    });

    it('should return 1 on first page with items', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 25 }, (_, i) => i)
      );

      expect((component as any).startRecord()).toBe(1);
    });

    it('should return correct start record on second page', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 25 }, (_, i) => i)
      );
      (component as any).currentPage.set(2);

      expect((component as any).startRecord()).toBe(11);
    });
  });

  describe('endRecord', () => {
    it('should return 0 when items is empty', () => {
      createComponent();

      expect((component as any).endRecord()).toBe(0);
    });

    it('should return page size when items fill a full page', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 25 }, (_, i) => i)
      );

      expect((component as any).endRecord()).toBe(10);
    });

    it('should cap at total count on the last partial page', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 25 }, (_, i) => i)
      );
      (component as any).currentPage.set(3);

      expect((component as any).endRecord()).toBe(25);
    });
  });

  describe('pageSizeSelectOptions', () => {
    it('should map default pageSizeOptions to label/value objects', () => {
      createComponent();

      expect((component as any).pageSizeSelectOptions()).toEqual([
        { label: '10', value: '10' },
        { label: '25', value: '25' },
        { label: '50', value: '50' },
        { label: '100', value: '100' },
      ]);
    });

    it('should reflect updated pageSizeOptions', () => {
      createComponent();
      fixture.componentRef.setInput('pageSizeOptions', [5, 20]);

      expect((component as any).pageSizeSelectOptions()).toEqual([
        { label: '5', value: '5' },
        { label: '20', value: '20' },
      ]);
    });
  });

  describe('onPageChange', () => {
    it('should update currentPage from custom event detail', () => {
      createComponent();
      const event = new CustomEvent('pageChange', { detail: { newPage: 3 } });

      (component as any).onPageChange(event);

      expect((component as any).currentPage()).toBe(3);
    });
  });

  describe('onPageSizeChange', () => {
    it('should update pageSize and reset currentPage to 1', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 100 }, (_, i) => i)
      );
      (component as any).currentPage.set(3);
      const event = { target: { value: '25' } } as unknown as Event;

      (component as any).onPageSizeChange(event);

      expect((component as any).pageSize()).toBe(25);
      expect((component as any).currentPage()).toBe(1);
    });
  });

  describe('grid input', () => {
    let mockGridInstance: {
      getCombinedFilter: jest.Mock;
      getDataSource: jest.Mock;
      on: jest.Mock;
      off: jest.Mock;
    };
    let mockStore: { load: jest.Mock };
    let mockGrid: { instance: typeof mockGridInstance };

    const getContentReadyHandler = (): (() => void) => {
      const registeredCall = mockGridInstance.on.mock.calls.find(([event]) => event === 'contentReady');
      return registeredCall![1] as () => void;
    };

    beforeEach(() => {
      jest.resetAllMocks();
      mockStore = { load: jest.fn().mockResolvedValue([]) };
      mockGridInstance = {
        getCombinedFilter: jest.fn().mockReturnValue(null),
        getDataSource: jest.fn().mockReturnValue({ store: jest.fn().mockReturnValue(mockStore) }),
        on: jest.fn(),
        off: jest.fn(),
      };
      mockGrid = { instance: mockGridInstance } as unknown as { instance: typeof mockGridInstance };
    });

    it('should subscribe to contentReady when grid is provided', () => {
      // Arrange
      createComponent();

      // Act
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();

      // Assert
      expect(mockGridInstance.on).toHaveBeenCalledWith('contentReady', expect.any(Function));
    });

    it('should unsubscribe from previous grid when grid changes', () => {
      // Arrange
      createComponent();
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      const secondGridInstance = {
        getCombinedFilter: jest.fn().mockReturnValue(null),
        getDataSource: jest
          .fn()
          .mockReturnValue({ store: jest.fn().mockReturnValue({ load: jest.fn().mockResolvedValue([]) }) }),
        on: jest.fn(),
        off: jest.fn(),
      };

      // Act
      fixture.componentRef.setInput('grid', { instance: secondGridInstance });
      fixture.detectChanges();

      // Assert
      expect(mockGridInstance.off).toHaveBeenCalledWith('contentReady', expect.any(Function));
    });

    it('should unsubscribe from grid when grid is set to null', () => {
      // Arrange
      createComponent();
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();

      // Act
      fixture.componentRef.setInput('grid', null);
      fixture.detectChanges();

      // Assert
      expect(mockGridInstance.off).toHaveBeenCalledWith('contentReady', expect.any(Function));
    });

    it('should update pagedItems with filtered results when filter is applied', fakeAsync(() => {
      // Arrange
      const allItems = Array.from({ length: 25 }, (_, i) => i);
      const filteredItems = [1, 2, 3];
      mockGridInstance.getCombinedFilter.mockReturnValue(['field', '=', 'value']);
      mockStore.load.mockResolvedValue(filteredItems);
      createComponent();
      fixture.componentRef.setInput('items', allItems);
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();

      // Act
      getContentReadyHandler()();
      flushMicrotasks();
      fixture.detectChanges();

      // Assert
      expect(component.pagedItems()).toEqual(filteredItems);
    }));

    it('should restore all items when filter is removed', fakeAsync(() => {
      // Arrange
      const allItems = Array.from({ length: 25 }, (_, i) => i);
      mockGridInstance.getCombinedFilter.mockReturnValue(['field', '=', 'value']);
      mockStore.load.mockResolvedValue([1, 2, 3]);
      createComponent();
      fixture.componentRef.setInput('items', allItems);
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      const handler = getContentReadyHandler();
      handler();
      flushMicrotasks();
      fixture.detectChanges();

      // Act
      mockGridInstance.getCombinedFilter.mockReturnValue(null);
      handler();
      fixture.detectChanges();

      // Assert
      expect(component.pagedItems()).toEqual(allItems.slice(0, 10));
    }));

    it('should not re-fetch when contentReady fires with unchanged filter', fakeAsync(() => {
      // Arrange
      mockGridInstance.getCombinedFilter.mockReturnValue(['field', '=', 'value']);
      mockStore.load.mockResolvedValue([1, 2, 3]);
      createComponent();
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      const handler = getContentReadyHandler();
      handler();
      flushMicrotasks();

      // Act
      handler();
      flushMicrotasks();

      // Assert
      expect(mockStore.load).toHaveBeenCalledTimes(1);
    }));

    it('should reset currentPage to 1 when filter changes', fakeAsync(() => {
      // Arrange
      const allItems = Array.from({ length: 50 }, (_, i) => i);
      mockGridInstance.getCombinedFilter.mockReturnValue(['field', '=', 'value1']);
      mockStore.load.mockResolvedValue(Array.from({ length: 30 }, (_, i) => i));
      createComponent();
      fixture.componentRef.setInput('items', allItems);
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      const handler = getContentReadyHandler();
      handler();
      flushMicrotasks();
      fixture.detectChanges();
      (component as any).currentPage.set(2);

      // Act
      mockGridInstance.getCombinedFilter.mockReturnValue(['field', '=', 'value2']);
      mockStore.load.mockResolvedValue([10, 20]);
      handler();
      flushMicrotasks();
      fixture.detectChanges();

      // Assert
      expect((component as any).currentPage()).toBe(1);
    }));

    it('should not reset currentPage when contentReady fires with unchanged filter', fakeAsync(() => {
      // Arrange
      const allItems = Array.from({ length: 50 }, (_, i) => i);
      mockGridInstance.getCombinedFilter.mockReturnValue(['field', '=', 'value']);
      mockStore.load.mockResolvedValue(Array.from({ length: 30 }, (_, i) => i));
      createComponent();
      fixture.componentRef.setInput('items', allItems);
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      const handler = getContentReadyHandler();
      handler();
      flushMicrotasks();
      fixture.detectChanges();
      (component as any).currentPage.set(2);

      // Act
      handler();
      flushMicrotasks();
      fixture.detectChanges();

      // Assert
      expect((component as any).currentPage()).toBe(2);
    }));

    it('should reset filteredItems and re-fetch when items input changes with active filter', fakeAsync(() => {
      // Arrange
      const initialItems = Array.from({ length: 15 }, (_, i) => i);
      mockGridInstance.getCombinedFilter.mockReturnValue(['field', '=', 'value']);
      mockStore.load.mockResolvedValue([1, 2, 3]);
      createComponent();
      fixture.componentRef.setInput('items', initialItems);
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      const handler = getContentReadyHandler();
      handler();
      flushMicrotasks();
      fixture.detectChanges();

      // Act
      const newItems = Array.from({ length: 15 }, (_, i) => i + 200);
      mockStore.load.mockResolvedValue([200, 201]);
      fixture.componentRef.setInput('items', newItems);
      fixture.detectChanges();
      fixture.detectChanges();

      // Assert - filteredItems cleared; effectiveItems falls back to new items
      expect(component.pagedItems()).toEqual(newItems.slice(0, 10));

      // And the next contentReady re-fetches because lastFilterJson was reset
      handler();
      flushMicrotasks();
      fixture.detectChanges();
      expect(mockStore.load).toHaveBeenCalledTimes(2);
    }));
  });
});
