import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { MockModule } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { DxTemplateModule } from 'devextreme-angular';
import { WbsEditCellTemplateComponent } from './wbs-edit-cell-template.component';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

describe('WbsEditCellTemplateComponent', () => {
  let component: WbsEditCellTemplateComponent;
  let fixture: ComponentFixture<WbsEditCellTemplateComponent>;
  let mockEstimatesApi: Partial<HcuiEstimatesApi>;
  let translocoService: TranslocoService;

  const mockWbsTree: WorkBreakdownTree = {
    id: 'test-tree-id',
    name: 'WorkBreakdown3',
    nodes: [],
    customerForestId: 'forest-123',
    color: '#000000',
  } as unknown as WorkBreakdownTree;

  beforeEach(async () => {
    mockEstimatesApi = {
      getEstimateWbsTreeByName: jest.fn().mockReturnValue(mockWbsTree),
    };

    await TestBed.configureTestingModule({
      imports: [
        WbsEditCellTemplateComponent,
        MockModule(DxTemplateModule),
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              workBreakdown1: 'Work Breakdown 1',
              workBreakdown2: 'Work Breakdown 2',
              workBreakdown3: 'Work Breakdown 3',
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: HcuiEstimatesApi, useValue: mockEstimatesApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    translocoService = TestBed.inject(TranslocoService);
  });

  function createComponent() {
    fixture = TestBed.createComponent(WbsEditCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should have correct template name', () => {
    createComponent();
    expect(component.templateName).toBe('wbsEditCellTemplate');
    expect(WbsEditCellTemplateComponent.templateName).toBe('wbsEditCellTemplate');
  });

  describe('getCategoryInfo', () => {
    it('should get the wbs category for the current cell', () => {
      createComponent();

      const mockCell = {
        column: { dataField: 'workBreakdown1' },
        data: { id: '1' },
      };

      const result = component.getCategoryInfo(mockCell);

      expect(mockEstimatesApi.getEstimateWbsTreeByName).toHaveBeenCalledWith('Work Breakdown');
      expect(result).toEqual({
        id: mockWbsTree.id,
        name: mockWbsTree.name,
      });
    });

    it('should get the cached wbs category for the current cell on repeated lookup', () => {
      createComponent();

      const mockCell = {
        column: { dataField: 'workBreakdown2' },
        data: { id: '1' },
      };

      // First call
      const result1 = component.getCategoryInfo(mockCell);
      // Second call with same dataField
      const result2 = component.getCategoryInfo(mockCell);

      expect(mockEstimatesApi.getEstimateWbsTreeByName).toHaveBeenCalledTimes(1);
      expect(mockEstimatesApi.getEstimateWbsTreeByName).toHaveBeenCalledWith('WorkBreakdown2');
      expect(result1).toEqual(result2);
    });

    it('should handle different wbs categories independently', () => {
      createComponent();

      const mockCell1 = {
        column: { dataField: 'workBreakdown1' },
        data: { id: '1' },
      };

      const mockCell2 = {
        column: { dataField: 'workBreakdown3' },
        data: { id: '2' },
      };

      component.getCategoryInfo(mockCell1);
      component.getCategoryInfo(mockCell2);

      expect(mockEstimatesApi.getEstimateWbsTreeByName).toHaveBeenCalledTimes(2);
      expect(mockEstimatesApi.getEstimateWbsTreeByName).toHaveBeenCalledWith('Work Breakdown');
      expect(mockEstimatesApi.getEstimateWbsTreeByName).toHaveBeenCalledWith('WorkBreakdown3');
    });
  });

  describe('wbs tag selection', () => {
    let mockSetValue: jest.Mock;
    let mockCloseEditCell: jest.Mock;
    let mockCell: any;

    beforeEach(() => {
      createComponent();
      mockSetValue = jest.fn();
      mockCloseEditCell = jest.fn();

      mockCell = {
        column: { dataField: 'workBreakdown1' },
        data: { id: '1' },
        setValue: mockSetValue,
        component: { closeEditCell: mockCloseEditCell },
      };
    });

    it('should save wbs tag selection changes with correct values', () => {
      const selectedTag: WbsNodeExtended = {
        id: 'node-123',
        nodeName: 'Selected Node Name',
        forestId: 'forest-456',
        treeId: 'tree-789',
      } as WbsNodeExtended;

      jest.spyOn(translocoService, 'translate').mockReturnValue('Work Breakdown 1');

      component.onWbsTagSelectionChanged(selectedTag, mockCell);

      expect(mockSetValue).toHaveBeenCalledWith({
        key: 'workBreakdown1',
        categoryName: 'Work Breakdown 1',
        nodeId: 'node-123',
        value: 'Selected Node Name',
        forestId: 'forest-456',
        treeId: 'tree-789',
      });
    });

    it('should finish editing after tag selection', () => {
      const selectedTag: WbsNodeExtended = {
        id: 'node-123',
        nodeName: 'Test Node',
        forestId: 'forest-456',
        treeId: 'tree-789',
      } as WbsNodeExtended;

      component.onWbsTagSelectionChanged(selectedTag, mockCell);

      expect(mockCloseEditCell).toHaveBeenCalled();
    });

    it('should translate category name correctly', () => {
      const selectedTag: WbsNodeExtended = {
        id: 'node-999',
        nodeName: 'Another Node',
        forestId: 'forest-111',
        treeId: 'tree-222',
      } as WbsNodeExtended;

      jest.spyOn(translocoService, 'translate').mockReturnValue('Translated Category');

      mockCell.column.dataField = 'workBreakdown2';
      component.onWbsTagSelectionChanged(selectedTag, mockCell);

      expect(translocoService.translate).toHaveBeenCalledWith('workBreakdown2');
    });
  });

  describe('onColumnWidthDetected', () => {
    let mockCell: any;

    beforeEach(() => {
      createComponent();
      mockCell = {
        column: { dataField: 'workBreakdown1' },
        data: { id: '1' },
      };
    });

    it('should update columnWidths signal when width changes', () => {
      component.onColumnWidthDetected(250, mockCell);

      expect(component.columnWidths()).toEqual({ workBreakdown1: 250 });
    });

    it('should not update columnWidths signal when width is the same', () => {
      // Set initial width
      component.columnWidths.set({ workBreakdown1: 250 });
      const updateSpy = jest.spyOn(component.columnWidths, 'update');

      // Try to set the same width
      component.onColumnWidthDetected(250, mockCell);

      expect(updateSpy).not.toHaveBeenCalled();
    });

    it('should update when width changes from initial value', () => {
      component.columnWidths.set({ workBreakdown1: 200 });

      component.onColumnWidthDetected(300, mockCell);

      expect(component.columnWidths()).toEqual({ workBreakdown1: 300 });
    });

    it('should handle multiple columns with different widths', () => {
      const mockCell1 = { column: { dataField: 'workBreakdown1' } };
      const mockCell2 = { column: { dataField: 'workBreakdown2' } };
      const mockCell3 = { column: { dataField: 'workBreakdown3' } };

      component.onColumnWidthDetected(200, mockCell1);
      component.onColumnWidthDetected(300, mockCell2);
      component.onColumnWidthDetected(400, mockCell3);

      expect(component.columnWidths()).toEqual({
        workBreakdown1: 200,
        workBreakdown2: 300,
        workBreakdown3: 400,
      });
    });

    it('should preserve existing column widths when updating a single column', () => {
      component.columnWidths.set({
        workBreakdown1: 200,
        workBreakdown2: 300,
      });

      const mockCell3 = { column: { dataField: 'workBreakdown3' } };
      component.onColumnWidthDetected(400, mockCell3);

      expect(component.columnWidths()).toEqual({
        workBreakdown1: 200,
        workBreakdown2: 300,
        workBreakdown3: 400,
      });
    });

    it('should update existing column width when it changes', () => {
      component.columnWidths.set({
        workBreakdown1: 200,
        workBreakdown2: 300,
      });

      component.onColumnWidthDetected(350, mockCell);

      expect(component.columnWidths()).toEqual({
        workBreakdown1: 350,
        workBreakdown2: 300,
      });
    });
  });
});
