import { TestBed } from '@angular/core/testing';
import { CostAllocationWbsGridConfig } from './cost-allocation-wbs-grid-config';
import { CostAllocationWbsGridColumnDefinition } from './cost-allocation-wbs-grid-column-definition';
import { TranslocoService } from '@jsverse/transloco';
import { CostAllocation, WbsCostAllocation } from '@hcworkspace/hcui/closeout/model';
import { signal, WritableSignal } from '@angular/core';

describe('CostAllocationWbsGridConfig', () => {
  let service: CostAllocationWbsGridConfig;
  let mockColumnDefinition: Partial<CostAllocationWbsGridColumnDefinition>;
  let mockTranslocoService: Partial<TranslocoService>;
  let onCreateNewTag: jest.Mock;
  let onClearClick: jest.Mock;
  let onFillBalanceClick: jest.Mock;
  let onSelectionChanged: jest.Mock;
  let selectedItemKeys: any;
  let isFillBalanceDisabled: any;
  let selectedCostAllocations: WritableSignal<CostAllocation[]>;
  let summaryDisplayFns: { percentageText: () => string; costText: () => string };

  const translations: Record<string, string> = {
    'closeoutFeature.wbsCostAllocation.noBreakdowns': 'No Breakdowns',
    'closeoutFeature.wbsCostAllocation.noBreakdownsMessage': 'No breakdowns have been added.',
    'closeoutFeature.wbsCostAllocation.newBreakdownTag': 'New Breakdown Tag',
    'closeoutFeature.wbsCostAllocation.clear': 'Clear',
    'closeoutFeature.wbsCostAllocation.clearValuesTooltip': 'Clear Values',
    'closeoutFeature.wbsCostAllocation.clearValuesTooltipDisabled': 'No Values',
    'closeoutFeature.wbsCostAllocation.fillBalance': 'Fill Balance',
    'closeoutFeature.wbsCostAllocation.fillBalanceTooltipEnabled':
      'Allocate remaining cost evenly to selected breakdowns',
    'closeoutFeature.wbsCostAllocation.fillBalanceTooltipDisabled': 'Select rows to allocate remaining cost evenly',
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
    onClearClick = jest.fn();
    onFillBalanceClick = jest.fn();
    onSelectionChanged = jest.fn();
    selectedItemKeys = signal<string[]>([]);
    isFillBalanceDisabled = signal(true);
    selectedCostAllocations = signal<CostAllocation[]>([]);
    summaryDisplayFns = {
      percentageText: jest.fn(() => '12.500%'),
      costText: jest.fn(() => '$125.00'),
    };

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
    let options: any;

    beforeEach(() => {
      options = service.getGridOptions(
        [],
        onCreateNewTag,
        onClearClick,
        onFillBalanceClick,
        onSelectionChanged,
        selectedItemKeys,
        selectedCostAllocations,
        isFillBalanceDisabled
      );
    });

    it('should return defined grid options', () => {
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

      const customOptions = service.getGridOptions(
        dataSource,
        onCreateNewTag,
        onClearClick,
        onFillBalanceClick,
        onSelectionChanged,
        selectedItemKeys,
        selectedCostAllocations,
        isFillBalanceDisabled
      );

      expect(customOptions.dataSource).toBe(dataSource);
    });

    it('should set keyExpr to tagId', () => {
      expect(options.keyExpr).toBe('tagId');
    });

    it('should set height to 100%', () => {
      expect(options.height).toBe('100%');
    });

    it('should use columns from CostAllocationWbsGridColumnDefinition', () => {
      expect(mockColumnDefinition.getColumns).toHaveBeenCalledWith(selectedCostAllocations);
      expect(options.columns).toBeDefined();
      expect(options.columns.length).toBe(2);
    });

    it('should disable column auto width', () => {
      expect(options.columnAutoWidth).toBe(false);
    });

    it('should disallow column resizing', () => {
      expect(options.allowColumnResizing).toBe(false);
    });

    it('should disallow column reordering', () => {
      expect(options.allowColumnReordering).toBe(false);
    });

    describe('editing', () => {
      it('should enable cell editing', () => {
        expect(options.editing).toBeDefined();
        expect(options.editing.allowUpdating).toBe(true);
        expect(options.editing.mode).toBe('cell');
      });
    });

    describe('selection', () => {
      it('should use multiple selection mode', () => {
        expect(options.selection).toBeDefined();
        expect(options.selection.mode).toBe('multiple');
      });

      it('should always show checkboxes', () => {
        expect(options.selection.showCheckBoxesMode).toBe('always');
      });

      it('should use page selectAllMode', () => {
        expect(options.selection.selectAllMode).toBe('page');
      });
    });

    describe('sorting', () => {
      it('should disable sorting', () => {
        expect(options.sorting).toBeDefined();
        expect(options.sorting.mode).toBe('none');
      });
    });

    describe('filterRow', () => {
      it('should hide the filter row', () => {
        expect(options.filterRow).toBeDefined();
        expect(options.filterRow.visible).toBe(false);
      });
    });

    describe('scrolling', () => {
      it('should use standard scrolling mode', () => {
        expect(options.scrolling).toBeDefined();
        expect(options.scrolling.mode).toBe('standard');
      });

      it('should always show scrollbar', () => {
        expect(options.scrolling.showScrollbar).toBe('always');
      });
    });

    describe('noDataInfoGraphic', () => {
      it('should be defined', () => {
        expect(options.noDataInfoGraphic).toBeDefined();
      });

      it('should have empty imageSrc', () => {
        expect(options.noDataInfoGraphic.imageSrc).toBe('');
      });

      it('should translate the title', () => {
        expect(options.noDataInfoGraphic.title).toBe('No Breakdowns');
        expect(mockTranslocoService.translate).toHaveBeenCalledWith('closeoutFeature.wbsCostAllocation.noBreakdowns');
      });

      it('should translate the message', () => {
        expect(options.noDataInfoGraphic.message).toBe('No breakdowns have been added.');
        expect(mockTranslocoService.translate).toHaveBeenCalledWith(
          'closeoutFeature.wbsCostAllocation.noBreakdownsMessage'
        );
      });

      it('should translate the button text', () => {
        expect(options.noDataInfoGraphic.buttonText).toBe('New Breakdown Tag');
        expect(mockTranslocoService.translate).toHaveBeenCalledWith(
          'closeoutFeature.wbsCostAllocation.newBreakdownTag'
        );
      });

      it('should set showOnlyOnInitialLoad to false', () => {
        expect(options.noDataInfoGraphic.showOnlyOnInitialLoad).toBe(false);
      });

      it('should wire buttonAction to the provided onCreateNewTag callback', () => {
        expect(typeof options.noDataInfoGraphic.buttonAction).toBe('function');
        options.noDataInfoGraphic.buttonAction!();
        expect(onCreateNewTag).toHaveBeenCalledTimes(1);
      });

      it('should use the exact callback reference passed in', () => {
        expect(options.noDataInfoGraphic.buttonAction).toBe(onCreateNewTag);
      });
    });

    it('should accept an empty data source', () => {
      expect(options.dataSource).toEqual([]);
    });

    it('should return independent options objects for separate calls', () => {
      const first = service.getGridOptions(
        [],
        onCreateNewTag,
        onClearClick,
        onFillBalanceClick,
        onSelectionChanged,
        selectedItemKeys,
        selectedCostAllocations,
        isFillBalanceDisabled
      );
      const second = service.getGridOptions(
        [],
        onCreateNewTag,
        onClearClick,
        onFillBalanceClick,
        onSelectionChanged,
        selectedItemKeys,
        selectedCostAllocations,
        isFillBalanceDisabled
      );

      expect(first).not.toBe(second);
    });

    describe('onRowUpdating', () => {
      it('should not set onRowUpdating when the callback is not provided', () => {
        expect(options.onRowUpdating).toBeUndefined();
      });

      it('should set onRowUpdating when a callback is provided', () => {
        const onRowUpdating = jest.fn();
        const customOptions = service.getGridOptions(
          [],
          onCreateNewTag,
          onClearClick,
          onFillBalanceClick,
          onSelectionChanged,
          selectedItemKeys,
          selectedCostAllocations,
          isFillBalanceDisabled,
          undefined,
          undefined,
          onRowUpdating
        );

        expect(customOptions.onRowUpdating).toBe(onRowUpdating);
      });
    });

    describe('summary', () => {
      it('should configure default summary text when display functions are not provided', () => {
        expect(options.summary).toBeDefined();
        expect(options.summary.totalItems).toHaveLength(3);

        const [labelItem, percentageItem] = options.summary.totalItems as any[];
        expect(labelItem.customizeText()).toBe('closeoutFeature.wbsCostAllocation.amountDistributed');
        expect(percentageItem.customizeText()).toBe('0.000%');
      });

      it('should use provided summary display functions', () => {
        const customOptions = service.getGridOptions(
          [],
          onCreateNewTag,
          onClearClick,
          onFillBalanceClick,
          onSelectionChanged,
          selectedItemKeys,
          selectedCostAllocations,
          isFillBalanceDisabled,
          undefined,
          summaryDisplayFns
        );

        const [, percentageItem, costItem] = customOptions.summary.totalItems as any[];
        expect(percentageItem.customizeText()).toBe('12.500%');
        expect(costItem.customizeText()).toBe('$125.00');
      });
    });

    describe('toolbarOptions', () => {
      it('should configure toolbarOptions with a clear button at items[1] that reacts to selection', () => {
        expect(options.toolbarOptions).toBeDefined();
        expect(options.toolbarOptions.visible).toBe(true);
        expect(options.toolbarOptions.showColumnGrouping).toBe(false);

        const items = options.toolbarOptions.items ?? [];
        expect(items.length).toBeGreaterThanOrEqual(2);

        const btn = items.find(
          (item: any) => item?.templateCssClass === 'theme-btn-text-primary btn-clear-selection'
        ) as any;
        expect(btn).toBeDefined();
        expect(btn.templateCssClass).toBe('theme-btn-text-primary btn-clear-selection');
        expect(typeof btn.itemClicked).toBe('function');
        expect(btn.text).toBe('Clear');

        // Initially disabled because selectedItemKeys is empty
        expect(typeof btn.isDisabled).toBe('function');
        expect(btn.isDisabled()).toBe(true);

        // Tooltip should reflect disabled state
        expect(typeof btn.tooltip).toBe('function');
        expect(btn.tooltip()).toBe('No Values');

        // Simulate selection and verify computed updates
        selectedItemKeys.set(['tag-1']);
        expect(btn.isDisabled()).toBe(false);
        expect(btn.tooltip()).toBe('Clear Values');

        // Trigger click and ensure the provided onClearClick is invoked
        btn.itemClicked();
        expect(onClearClick).toHaveBeenCalledTimes(1);
      });

      it('should configure toolbarOptions with a fill balance button that reacts to isFillBalanceDisabled', () => {
        const items = options.toolbarOptions.items ?? [];
        expect(items.length).toBeGreaterThanOrEqual(2);

        const btn = items.find(
          (item: any) => item?.templateCssClass === 'theme-button-primary-outline-small btn-fill-balance'
        ) as any;
        expect(btn).toBeDefined();
        expect(btn.text).toBe('Fill Balance');
        expect(typeof btn.itemClicked).toBe('function');

        // Initially disabled because isFillBalanceDisabled is true
        expect(typeof btn.isDisabled).toBe('function');
        expect(btn.isDisabled()).toBe(true);

        // Tooltip reflects disabled translation
        expect(typeof btn.tooltip).toBe('function');
        expect(btn.tooltip()).toBe('Select rows to allocate remaining cost evenly');

        // Update the signal to enabled state
        isFillBalanceDisabled.set(false);
        expect(btn.isDisabled()).toBe(false);
        expect(btn.tooltip()).toBe('Allocate remaining cost evenly to selected breakdowns');

        // Trigger click
        btn.itemClicked();
        expect(onFillBalanceClick).toHaveBeenCalledTimes(1);
      });
    });

    describe('onEditorPreparing', () => {
      it('should define onEditorPreparing on the grid options', () => {
        expect(typeof options.onEditorPreparing).toBe('function');
      });

      it('should not modify editorOptions when parentType is not dataRow', () => {
        const originalOnInitialized = jest.fn();
        const event = {
          parentType: 'headerRow',
          dataField: 'allocatedPercentage',
          editorOptions: { onInitialized: originalOnInitialized },
        };

        options.onEditorPreparing!(event);

        expect(event.editorOptions.onInitialized).toBe(originalOnInitialized);
      });

      it('should not modify editorOptions when dataField is unrelated', () => {
        const originalOnInitialized = jest.fn();
        const event = {
          parentType: 'dataRow',
          dataField: 'tagName',
          editorOptions: { onInitialized: originalOnInitialized },
        };

        options.onEditorPreparing!(event);

        expect(event.editorOptions.onInitialized).toBe(originalOnInitialized);
      });

      it.each(['allocatedPercentage', 'allocatedCost'])('should replace onInitialized for %s field', (dataField) => {
        const originalOnInitialized = jest.fn();
        const event = {
          parentType: 'dataRow',
          dataField,
          editorOptions: { onInitialized: originalOnInitialized },
        };

        options.onEditorPreparing!(event);

        expect(event.editorOptions.onInitialized).not.toBe(originalOnInitialized);
        expect(typeof event.editorOptions.onInitialized).toBe('function');
      });

      it.each(['allocatedPercentage', 'allocatedCost'])(
        'should still call the original onInitialized for %s when one was set',
        (dataField) => {
          const originalOnInitialized = jest.fn();
          const event = {
            parentType: 'dataRow',
            dataField,
            editorOptions: { onInitialized: originalOnInitialized },
          };

          options.onEditorPreparing!(event);

          jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
            cb(0);
            return 0;
          });

          const args = { component: null };
          event.editorOptions.onInitialized(args);

          expect(originalOnInitialized).toHaveBeenCalledWith(args);
        }
      );

      it.each(['allocatedPercentage', 'allocatedCost'])(
        'should select the input element when editor initialises for %s',
        (dataField) => {
          const event: any = {
            parentType: 'dataRow',
            dataField,
            editorOptions: {},
          };

          options.onEditorPreparing!(event);

          const mockInputElement = { select: jest.fn() };
          const mockElement = { querySelector: jest.fn().mockReturnValue(mockInputElement) };
          const mockComponent = { element: jest.fn().mockReturnValue(mockElement) };

          jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
            cb(0);
            return 0;
          });

          event.editorOptions.onInitialized({ component: mockComponent });

          expect(mockElement.querySelector).toHaveBeenCalledWith('.dx-texteditor-input');
          expect(mockInputElement.select).toHaveBeenCalledTimes(1);
        }
      );

      it.each(['allocatedPercentage', 'allocatedCost'])(
        'should not throw when the component is null for %s',
        (dataField) => {
          const event: any = {
            parentType: 'dataRow',
            dataField,
            editorOptions: {},
          };

          options.onEditorPreparing!(event);

          jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
            cb(0);
            return 0;
          });

          expect(() => event.editorOptions.onInitialized({ component: null })).not.toThrow();
        }
      );

      it.each(['allocatedPercentage', 'allocatedCost'])(
        'should not throw when the input element is not found for %s',
        (dataField) => {
          const event: any = {
            parentType: 'dataRow',
            dataField,
            editorOptions: {},
          };

          options.onEditorPreparing!(event);

          const mockElement = { querySelector: jest.fn().mockReturnValue(null) };
          const mockComponent = { element: jest.fn().mockReturnValue(mockElement) };

          jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
            cb(0);
            return 0;
          });

          expect(() => event.editorOptions.onInitialized({ component: mockComponent })).not.toThrow();
        }
      );

      afterEach(() => {
        jest.restoreAllMocks();
      });
    });
  });
});
