import { TestBed } from '@angular/core/testing';
import { CostAllocationWbsGridConfig } from './cost-allocation-wbs-grid-config';
import { CostAllocationWbsGridColumnDefinition } from './cost-allocation-wbs-grid-column-definition';
import { TranslocoService } from '@jsverse/transloco';
import { WbsCostAllocation } from '@hcworkspace/hcui/closeout/model';

describe('CostAllocationWbsGridConfig', () => {
  let service: CostAllocationWbsGridConfig;
  let mockColumnDefinition: Partial<CostAllocationWbsGridColumnDefinition>;
  let mockTranslocoService: Partial<TranslocoService>;
  let onCreateNewTag: jest.Mock;

  const translations: Record<string, string> = {
    'closeoutFeature.wbsCostAllocation.noBreakdowns': 'No Breakdowns',
    'closeoutFeature.wbsCostAllocation.noBreakdownsMessage': 'No breakdowns have been added.',
    'closeoutFeature.wbsCostAllocation.newBreakdownTag': 'New Breakdown Tag',
  };

  beforeEach(() => {
    mockColumnDefinition = {
      getColumns: jest.fn(() => [
        { dataField: 'tagName', caption: 'Breakdown' },
        { dataField: 'allocatedPercentage', caption: '%' },
      ]),
    };

    mockTranslocoService = {
      translate: jest.fn((key: string) => translations[key] ?? key),
    };

    onCreateNewTag = jest.fn();

    TestBed.configureTestingModule({
      providers: [
        CostAllocationWbsGridConfig,
        { provide: CostAllocationWbsGridColumnDefinition, useValue: mockColumnDefinition },
        { provide: TranslocoService, useValue: mockTranslocoService },
      ],
    });

    service = TestBed.inject(CostAllocationWbsGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getGridOptions', () => {
    it('should return defined grid options', () => {
      const options = service.getGridOptions([], onCreateNewTag);

      expect(options).toBeDefined();
    });

    it('should set the provided dataSource', () => {
      const dataSource: WbsCostAllocation[] = [
        {
          tagId: '1',
          tagName: 'Tag A',
          categoryId: 'c1',
          allocatedPercentage: 0,
          allocatedCost: 0,
          containsTakeoffs: false,
        },
      ];

      const options = service.getGridOptions(dataSource, onCreateNewTag);

      expect(options.dataSource).toBe(dataSource);
    });

    it('should set keyExpr to tagId', () => {
      const options = service.getGridOptions([], onCreateNewTag);

      expect(options.keyExpr).toBe('tagId');
    });

    it('should set height to 100%', () => {
      const options = service.getGridOptions([], onCreateNewTag);

      expect(options.height).toBe('100%');
    });

    it('should use columns from CostAllocationWbsGridColumnDefinition', () => {
      const options = service.getGridOptions([], onCreateNewTag);

      expect(mockColumnDefinition.getColumns).toHaveBeenCalled();
      expect(options.columns).toBeDefined();
      expect(options.columns.length).toBe(2);
    });

    it('should disable column auto width', () => {
      const options = service.getGridOptions([], onCreateNewTag);

      expect(options.columnAutoWidth).toBe(false);
    });

    it('should disallow column resizing', () => {
      const options = service.getGridOptions([], onCreateNewTag);

      expect(options.allowColumnResizing).toBe(false);
    });

    it('should disallow column reordering', () => {
      const options = service.getGridOptions([], onCreateNewTag);

      expect(options.allowColumnReordering).toBe(false);
    });

    describe('editing', () => {
      it('should enable cell editing', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.editing).toBeDefined();
        expect(options.editing.allowUpdating).toBe(true);
        expect(options.editing.mode).toBe('cell');
      });
    });

    describe('selection', () => {
      it('should use multiple selection mode', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.selection).toBeDefined();
        expect(options.selection.mode).toBe('multiple');
      });

      it('should always show checkboxes', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.selection.showCheckBoxesMode).toBe('always');
      });

      it('should use page selectAllMode', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.selection.selectAllMode).toBe('page');
      });
    });

    describe('sorting', () => {
      it('should disable sorting', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.sorting).toBeDefined();
        expect(options.sorting.mode).toBe('none');
      });
    });

    describe('filterRow', () => {
      it('should hide the filter row', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.filterRow).toBeDefined();
        expect(options.filterRow.visible).toBe(false);
      });
    });

    describe('scrolling', () => {
      it('should use standard scrolling mode', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.scrolling).toBeDefined();
        expect(options.scrolling.mode).toBe('standard');
      });

      it('should always show scrollbar', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.scrolling.showScrollbar).toBe('always');
      });
    });

    describe('noDataInfoGraphic', () => {
      it('should be defined', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.noDataInfoGraphic).toBeDefined();
      });

      it('should have empty imageSrc', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.noDataInfoGraphic.imageSrc).toBe('');
      });

      it('should translate the title', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.noDataInfoGraphic.title).toBe('No Breakdowns');
        expect(mockTranslocoService.translate).toHaveBeenCalledWith('closeoutFeature.wbsCostAllocation.noBreakdowns');
      });

      it('should translate the message', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.noDataInfoGraphic.message).toBe('No breakdowns have been added.');
        expect(mockTranslocoService.translate).toHaveBeenCalledWith(
          'closeoutFeature.wbsCostAllocation.noBreakdownsMessage'
        );
      });

      it('should translate the button text', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.noDataInfoGraphic.buttonText).toBe('New Breakdown Tag');
        expect(mockTranslocoService.translate).toHaveBeenCalledWith(
          'closeoutFeature.wbsCostAllocation.newBreakdownTag'
        );
      });

      it('should set showOnlyOnInitialLoad to false', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.noDataInfoGraphic.showOnlyOnInitialLoad).toBe(false);
      });

      it('should wire buttonAction to the provided onCreateNewTag callback', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(typeof options.noDataInfoGraphic.buttonAction).toBe('function');
        options.noDataInfoGraphic.buttonAction!();
        expect(onCreateNewTag).toHaveBeenCalledTimes(1);
      });

      it('should use the exact callback reference passed in', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.noDataInfoGraphic.buttonAction).toBe(onCreateNewTag);
      });
    });

    it('should accept an empty data source', () => {
      const options = service.getGridOptions([], onCreateNewTag);

      expect(options.dataSource).toEqual([]);
    });

    it('should return independent options objects for separate calls', () => {
      const first = service.getGridOptions([], onCreateNewTag);
      const second = service.getGridOptions([], onCreateNewTag);

      expect(first).not.toBe(second);
    });

    describe('onRowUpdating', () => {
      it('should not set onRowUpdating when the callback is not provided', () => {
        const options = service.getGridOptions([], onCreateNewTag);

        expect(options.onRowUpdating).toBeUndefined();
      });

      it('should set onRowUpdating when a callback is provided', () => {
        const onRowUpdating = jest.fn();
        const options = service.getGridOptions([], onCreateNewTag, onRowUpdating);

        expect(options.onRowUpdating).toBe(onRowUpdating);
      });
    });
  });
});
