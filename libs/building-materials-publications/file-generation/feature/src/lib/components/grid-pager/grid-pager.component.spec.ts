import { ComponentFixture, TestBed } from '@angular/core/testing';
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

  describe('currentPage', () => {
    it('should initialize to 1', () => {
      createComponent();

      expect((component as any).currentPage()).toBe(1);
    });

    it('should stay on page 1 when items update while on page 1', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 11 }, (_, i) => i)
      );

      fixture.componentRef.setInput('items', [1, 2, 3]);

      expect((component as any).currentPage()).toBe(1);
    });

    it('should preserve current page when items update and page is still valid', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 30 }, (_, i) => i)
      );
      (component as any).currentPage.set(2);

      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 35 }, (_, i) => i)
      );

      expect((component as any).currentPage()).toBe(2);
    });

    it('should clamp to last page when items shrink below current page', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 30 }, (_, i) => i)
      );
      (component as any).currentPage.set(3);

      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 15 }, (_, i) => i)
      );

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
      pageIndex: jest.Mock;
      totalCount: jest.Mock;
      on: jest.Mock;
      off: jest.Mock;
    };
    let mockGrid: { instance: typeof mockGridInstance };

    const getOptionChangedHandler = (): ((e: { fullName: string }) => void) => {
      const registeredCall = mockGridInstance.on.mock.calls.find(([event]) => event === 'optionChanged');
      return registeredCall![1] as (e: { fullName: string }) => void;
    };

    const getContentReadyHandler = (): (() => void) => {
      const registeredCall = mockGridInstance.on.mock.calls.find(([event]) => event === 'contentReady');
      return registeredCall![1] as () => void;
    };

    beforeEach(() => {
      jest.resetAllMocks();
      mockGridInstance = {
        pageIndex: jest.fn(),
        totalCount: jest.fn().mockReturnValue(0),
        on: jest.fn(),
        off: jest.fn(),
      };
      mockGrid = { instance: mockGridInstance } as unknown as { instance: typeof mockGridInstance };
    });

    it('should subscribe to optionChanged and contentReady when grid is provided', () => {
      createComponent();

      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();

      expect(mockGridInstance.on).toHaveBeenCalledWith('optionChanged', expect.any(Function));
      expect(mockGridInstance.on).toHaveBeenCalledWith('contentReady', expect.any(Function));
    });

    it('should unsubscribe from previous grid when grid changes', () => {
      createComponent();
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      const secondGridInstance = {
        pageIndex: jest.fn(),
        totalCount: jest.fn().mockReturnValue(0),
        on: jest.fn(),
        off: jest.fn(),
      };

      fixture.componentRef.setInput('grid', { instance: secondGridInstance });
      fixture.detectChanges();

      expect(mockGridInstance.off).toHaveBeenCalledWith('optionChanged', expect.any(Function));
      expect(mockGridInstance.off).toHaveBeenCalledWith('contentReady', expect.any(Function));
    });

    it('should unsubscribe when grid is set to null', () => {
      createComponent();
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();

      fixture.componentRef.setInput('grid', null);
      fixture.detectChanges();

      expect(mockGridInstance.off).toHaveBeenCalledWith('optionChanged', expect.any(Function));
      expect(mockGridInstance.off).toHaveBeenCalledWith('contentReady', expect.any(Function));
    });

    it('should restore pageIndex when sort column option changes', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 50 }, (_, i) => i)
      );
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      (component as any).currentPage.set(4);
      mockGridInstance.pageIndex.mockReturnValue(0);

      getOptionChangedHandler()({ fullName: 'columns[0].sortOrder' });

      expect(mockGridInstance.pageIndex).toHaveBeenCalledWith(3);
    });

    it('should restore pageIndex when sortIndex option changes', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 50 }, (_, i) => i)
      );
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      (component as any).currentPage.set(2);
      mockGridInstance.pageIndex.mockReturnValue(0);

      getOptionChangedHandler()({ fullName: 'columns[2].sortIndex' });

      expect(mockGridInstance.pageIndex).toHaveBeenCalledWith(1);
    });

    it('should not call pageIndex for non-sort option changes', () => {
      createComponent();
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();

      getOptionChangedHandler()({ fullName: 'columns[0].visible' });

      expect(mockGridInstance.pageIndex).not.toHaveBeenCalled();
    });

    it('should restore pageIndex when DX resets it via paging.pageIndex event', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 30 }, (_, i) => i)
      );
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      (component as any).currentPage.set(2);
      mockGridInstance.pageIndex.mockReturnValue(0);

      getOptionChangedHandler()({ fullName: 'paging.pageIndex' });

      expect(mockGridInstance.pageIndex).toHaveBeenCalledWith(1);
    });

    it('should not call pageIndex setter when DX pageIndex already matches currentPage', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 30 }, (_, i) => i)
      );
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      (component as any).currentPage.set(2);
      mockGridInstance.pageIndex.mockReturnValue(1);

      getOptionChangedHandler()({ fullName: 'paging.pageIndex' });

      expect(mockGridInstance.pageIndex).toHaveBeenCalledTimes(1);
      expect(mockGridInstance.pageIndex).not.toHaveBeenCalledWith(1);
    });

    it('should use filteredCount from contentReady for totalCount', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 50 }, (_, i) => i)
      );
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      mockGridInstance.totalCount.mockReturnValue(5);

      getContentReadyHandler()();

      expect((component as any).totalCount()).toBe(5);
    });

    it('should clamp currentPage to last filtered page when filter reduces total pages', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 50 }, (_, i) => i)
      );
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      (component as any).currentPage.set(4);
      mockGridInstance.totalCount.mockReturnValue(5); // only 5 items after filter, fits on page 1

      getContentReadyHandler()();

      expect((component as any).currentPage()).toBe(1);
    });

    it('should reset filteredCount to null when grid is removed', () => {
      createComponent();
      fixture.componentRef.setInput(
        'items',
        Array.from({ length: 50 }, (_, i) => i)
      );
      fixture.componentRef.setInput('grid', mockGrid);
      fixture.detectChanges();
      mockGridInstance.totalCount.mockReturnValue(5);
      getContentReadyHandler()();

      fixture.componentRef.setInput('grid', null);
      fixture.detectChanges();

      expect((component as any).filteredCount()).toBeNull();
      expect((component as any).totalCount()).toBe(50);
    });
  });
});
