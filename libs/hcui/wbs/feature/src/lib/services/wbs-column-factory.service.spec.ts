import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { WbsColumnFactory } from './wbs-column-factory.service';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { WbsColumnFilterService } from './wbs-column-filter.service';
import { MockService } from 'ng-mocks';
import { WbsCellTemplateComponent } from '../components/templates/wbs-cell-template/wbs-cell-template.component';
import { WbsEditCellTemplateComponent } from '../components/templates/wbs-edit-cell-template/wbs-edit-cell-template.component';

describe('WbsColumnFactory', () => {
  let subject: WbsColumnFactory;
  let mockHcuiEstimatesApi: HcuiEstimatesApi;
  let mockWbsColumnFilterService: WbsColumnFilterService;
  let mockTranslocoService: TranslocoService;

  const mockWbsTrees = [
    { id: 'tree-1', name: 'Work Breakdown', forestId: 'forest-1', color: null },
    { id: 'tree-2', name: 'WorkBreakdown2', forestId: 'forest-1', color: null },
    { id: 'tree-3', name: 'WorkBreakdown3', forestId: 'forest-1', color: null },
  ];

  const mockWbsLookup = [
    { id: -1, text: '(Blanks)' },
    { id: 'node-1', text: 'Node 1' },
    { id: 'node-2', text: 'Node 2' },
  ];

  const translationMap = {
    'workBreakdownStructure.treeNames.Work Breakdown': 'Work Breakdown',
    'workBreakdownStructure.treeNames.WorkBreakdown2': 'Work Breakdown 2',
    'workBreakdownStructure.treeNames.WorkBreakdown3': 'Work Breakdown 3',
  };

  beforeEach(() => {
    mockHcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      estimateWbsTreeList: signal([]),
    });
    mockWbsColumnFilterService = MockService(WbsColumnFilterService, {
      getWbsNodeLookup: jest.fn(),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        WbsColumnFactory,
        { provide: HcuiEstimatesApi, useFactory: () => mockHcuiEstimatesApi },
        { provide: WbsColumnFilterService, useFactory: () => mockWbsColumnFilterService },
      ],
    });

    mockTranslocoService = TestBed.inject(TranslocoService);
    jest.spyOn(mockTranslocoService, 'translate').mockImplementation((key: string) => {
      return translationMap[key] || key;
    });

    subject = TestBed.inject(WbsColumnFactory);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  describe('createColumns', () => {
    beforeEach(() => {
      mockHcuiEstimatesApi.estimateWbsTreeList = signal(mockWbsTrees);
      (mockWbsColumnFilterService.getWbsNodeLookup as jest.Mock).mockReturnValue(mockWbsLookup);
    });

    it('should create columns for each WBS tree', () => {
      const columns = subject.createColumns({ allowFiltering: false, allowEditing: false });

      expect(columns.length).toBe(3);
      expect(mockHcuiEstimatesApi.estimateWbsTreeList()).toEqual(mockWbsTrees);
    });

    it('should set correct dataField for "Work Breakdown" tree', () => {
      const columns = subject.createColumns({ allowFiltering: false, allowEditing: false });

      const workBreakdownColumn = columns[0];
      expect(workBreakdownColumn.dataField).toBe('workBreakdown1');
    });

    it('should set correct dataField for other trees with camelCase conversion', () => {
      const columns = subject.createColumns({ allowFiltering: false, allowEditing: false });

      const wbs2Column = columns[1];
      expect(wbs2Column.dataField).toBe('workBreakdown2');

      const wbs3Column = columns[2];
      expect(wbs3Column.dataField).toBe('workBreakdown3');
    });

    it('should translate column captions correctly', () => {
      subject.createColumns({ allowFiltering: false, allowEditing: false });

      expect(mockTranslocoService.translate).toHaveBeenCalledWith('workBreakdownStructure.treeNames.Work Breakdown');
      expect(mockTranslocoService.translate).toHaveBeenCalledWith('workBreakdownStructure.treeNames.WorkBreakdown2');
      expect(mockTranslocoService.translate).toHaveBeenCalledWith('workBreakdownStructure.treeNames.WorkBreakdown3');
    });

    it('should sort columns alphabetically by translated name', () => {
      const columns = subject.createColumns({ allowFiltering: false, allowEditing: false });

      // Based on translated names: 'Work Breakdown', 'Work Breakdown 2', 'Work Breakdown 3'
      expect(columns[0].caption).toBe('Work Breakdown');
      expect(columns[1].caption).toBe('Work Breakdown 2');
      expect(columns[2].caption).toBe('Work Breakdown 3');
      expect(columns[0].dataField).toBe('workBreakdown1');
      expect(columns[1].dataField).toBe('workBreakdown2');
      expect(columns[2].dataField).toBe('workBreakdown3');
    });

    it('should sort columns correctly when translations change order', () => {
      // Set up trees that would be in different order when translated
      const unsortedTrees = [
        { id: 'tree-z', name: 'WorkBreakdown5', forestId: 'forest-1', color: null },
        { id: 'tree-a', name: 'WorkBreakdown4', forestId: 'forest-1', color: null },
        { id: 'tree-m', name: 'WorkBreakdown6', forestId: 'forest-1', color: null },
      ];

      mockHcuiEstimatesApi.estimateWbsTreeList = signal(unsortedTrees);
      jest.spyOn(mockTranslocoService, 'translate').mockImplementation((key: string) => {
        const translations = {
          'workBreakdownStructure.treeNames.WorkBreakdown5': 'Alpha Breakdown',
          'workBreakdownStructure.treeNames.WorkBreakdown4': 'Zebra Breakdown',
          'workBreakdownStructure.treeNames.WorkBreakdown6': 'Middle Breakdown',
        };
        return translations[key] || key;
      });

      const columns = subject.createColumns({ allowFiltering: false, allowEditing: false });

      // Should be sorted as: Alpha Breakdown, Middle Breakdown, Zebra Breakdown
      expect(columns[0].caption).toBe('Alpha Breakdown');
      expect(columns[0].dataField).toBe('workBreakdown5');
      expect(columns[1].caption).toBe('Middle Breakdown');
      expect(columns[1].dataField).toBe('workBreakdown6');
      expect(columns[2].caption).toBe('Zebra Breakdown');
      expect(columns[2].dataField).toBe('workBreakdown4');
    });

    it('should set custom cell template', () => {
      const columns = subject.createColumns({ allowFiltering: false, allowEditing: false });

      columns.forEach((column) => {
        expect(column.customCellTemplate).toBeDefined();
        expect(column.customCellTemplate.templateName).toBe(WbsCellTemplateComponent.templateName);
        expect(column.customCellTemplate.component).toBe(WbsCellTemplateComponent);
      });
    });

    it('should set custom edit cell template', () => {
      const columns = subject.createColumns({ allowFiltering: false, allowEditing: false });

      columns.forEach((column) => {
        expect(column.customEditCellTemplate).toBeDefined();
        expect(column.customEditCellTemplate.templateName).toBe(WbsEditCellTemplateComponent.templateName);
        expect(column.customEditCellTemplate.component).toBe(WbsEditCellTemplateComponent);
      });
    });

    it('should set allowEditing based on options', () => {
      const columnsEditable = subject.createColumns({ allowFiltering: false, allowEditing: true });
      columnsEditable.forEach((column) => {
        expect(column.allowEditing).toBe(true);
      });

      const columnsReadOnly = subject.createColumns({ allowFiltering: false, allowEditing: false });
      columnsReadOnly.forEach((column) => {
        expect(column.allowEditing).toBe(false);
      });
    });

    it('should set width to 100', () => {
      const columns = subject.createColumns({ allowFiltering: false, allowEditing: false });

      columns.forEach((column) => {
        expect(column.width).toBe(100);
      });
    });

    it('should set allowSorting to false', () => {
      const columns = subject.createColumns({ allowFiltering: false, allowEditing: false });

      columns.forEach((column) => {
        expect(column.allowSorting).toBe(false);
      });
    });

    describe('with filtering disabled', () => {
      it('should set allowFiltering to false', () => {
        const columns = subject.createColumns({ allowFiltering: false, allowEditing: false });

        columns.forEach((column) => {
          expect(column.allowFiltering).toBe(false);
        });
      });

      it('should not set lookup', () => {
        const columns = subject.createColumns({ allowFiltering: false, allowEditing: false });

        columns.forEach((column) => {
          expect(column.lookup).toBeUndefined();
        });
      });

      it('should not call getWbsNodeLookup', () => {
        subject.createColumns({ allowFiltering: false, allowEditing: false });

        expect(mockWbsColumnFilterService.getWbsNodeLookup).not.toHaveBeenCalled();
      });
    });

    describe('with filtering enabled', () => {
      it('should set allowFiltering to true', () => {
        const columns = subject.createColumns({ allowFiltering: true, allowEditing: false });

        columns.forEach((column) => {
          expect(column.allowFiltering).toBe(true);
        });
      });

      it('should set lookup for each column', () => {
        const columns = subject.createColumns({ allowFiltering: true, allowEditing: false });

        columns.forEach((column) => {
          expect(column.lookup).toBeDefined();
          expect(column.lookup).toEqual(mockWbsLookup as any);
        });
      });

      it('should call getWbsNodeLookup for each tree', () => {
        subject.createColumns({ allowFiltering: true, allowEditing: false });

        expect(mockWbsColumnFilterService.getWbsNodeLookup).toHaveBeenCalledTimes(3);
        expect(mockWbsColumnFilterService.getWbsNodeLookup).toHaveBeenCalledWith('tree-1');
        expect(mockWbsColumnFilterService.getWbsNodeLookup).toHaveBeenCalledWith('tree-2');
        expect(mockWbsColumnFilterService.getWbsNodeLookup).toHaveBeenCalledWith('tree-3');
      });

      it('should set calculateFilterExpression function', () => {
        const columns = subject.createColumns({ allowFiltering: true, allowEditing: false });

        columns.forEach((column) => {
          expect(column.calculateFilterExpression).toBeDefined();
          expect(typeof column.calculateFilterExpression).toBe('function');
        });
      });

      describe('calculateFilterExpression', () => {
        ['workBreakdown1', 'workBreakdown2', 'workBreakdown3', 'workBreakdown4', ''].forEach((wbsField, index) => {});

        it('should return correct equals filter expression for each wbs column when value exists', () => {
          const columns = subject.createColumns({ allowFiltering: true, allowEditing: false });

          const wbs1Column = columns[0];
          let filterExpression = wbs1Column.calculateFilterExpression('node-1', '', '');
          expect(filterExpression).toEqual(['workBreakdown1', '=', 'node-1']);

          const wwbs2Column = columns[1];
          filterExpression = wwbs2Column.calculateFilterExpression('node-1', '', '');
          expect(filterExpression).toEqual(['workBreakdown2', '=', 'node-1']);

          const wwbs3Column = columns[2];
          filterExpression = wwbs3Column.calculateFilterExpression('node-1', '', '');
          expect(filterExpression).toEqual(['workBreakdown3', '=', 'node-1']);
        });
      });

      it('should return correct equals filter expression for each wbs column when blank values (-1)', () => {
        const columns = subject.createColumns({ allowFiltering: true, allowEditing: false });

        const workBreakdownColumn = columns[0];
        const filterExpression = workBreakdownColumn.calculateFilterExpression(-1, '', '');

        expect(filterExpression).toEqual(['workBreakdown1', '=', null]);
      });
    });
  });

  it('should handle empty WBS tree list', () => {
    mockHcuiEstimatesApi.estimateWbsTreeList = signal([]);

    const columns = subject.createColumns({ allowFiltering: false, allowEditing: false });

    expect(columns.length).toBe(0);
  });

  it('should handle null WBS tree list', () => {
    mockHcuiEstimatesApi.estimateWbsTreeList = signal(null);

    const columns = subject.createColumns({ allowFiltering: false, allowEditing: false });

    expect(columns.length).toBe(0);
  });

  it('should create columns with both filtering and editing enabled', () => {
    const columns = subject.createColumns({ allowFiltering: true, allowEditing: true });

    columns.forEach((column) => {
      expect(column.allowFiltering).toBe(true);
      expect(column.allowEditing).toBe(true);
      expect(column.lookup).toBeDefined();
      expect(column.calculateFilterExpression).toBeDefined();
    });
  });
});
