import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { SidePanelComponent } from './side-panel.component';

// Mock modules at the top level
jest.mock('devextreme/excel_exporter', () => ({
  exportDataGrid: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('file-saver', () => ({
  default: jest.fn(),
}));

jest.mock('exceljs', () => ({
  Workbook: jest.fn(),
}));

describe('SidePanelComponent', () => {
  let component: SidePanelComponent;
  let fixture: ComponentFixture<SidePanelComponent>;

  const mockBOMItems: BOMItem[] = [
    {
      id: '1',
      partNumber: 'PART-001',
      name: 'Sample Part',
      category: 'Pipe',
      quantity: 10,
      length: 5.5,
      totalWeight: 100.25,
      status: 'approved',
      weight: 10.025,
      size: '2 inch',
    },
    {
      id: '2',
      partNumber: 'PART-002',
      name: 'Another Part',
      category: 'Fitting',
      quantity: 20,
      totalWeight: 50.75,
      status: 'pending',
    },
  ];

  beforeEach(async () => {
    // Clear localStorage before each test
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [
        SidePanelComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [provideTranslocoLocale()],
    }).compileComponents();

    fixture = TestBed.createComponent(SidePanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialization', () => {
    it('should initialize with default values', () => {
      expect(component.items).toEqual([]);
      expect(component.loading).toBe(false);
      expect(component.error).toBeNull();
    });

    it('should initialize toolbarCollapsed from localStorage when true', () => {
      localStorage.setItem('bom-panel-collapsed', 'true');
      const newFixture = TestBed.createComponent(SidePanelComponent);
      const newComponent = newFixture.componentInstance;
      expect(newComponent.toolbarCollapsed()).toBe(true);
    });

    it('should initialize toolbarCollapsed from localStorage when false', () => {
      localStorage.setItem('bom-panel-collapsed', 'false');
      const newFixture = TestBed.createComponent(SidePanelComponent);
      const newComponent = newFixture.componentInstance;
      expect(newComponent.toolbarCollapsed()).toBe(false);
    });

    it('should initialize toolbarCollapsed to false by default', () => {
      const newFixture = TestBed.createComponent(SidePanelComponent);
      const newComponent = newFixture.componentInstance;
      expect(newComponent.toolbarCollapsed()).toBe(false);
    });
  });

  describe('close()', () => {
    it('should set toolbarCollapsed to true', () => {
      component.toolbarCollapsed.set(false);
      component.close();
      expect(component.toolbarCollapsed()).toBe(true);
    });

    it('should emit isOpen event with false', (done) => {
      component.isOpen.subscribe((value) => {
        expect(value).toBe(false);
        done();
      });
      component.close();
    });

    it('should set collapsed state and emit', (done) => {
      component.toolbarCollapsed.set(false);
      component.isOpen.subscribe((value) => {
        expect(component.toolbarCollapsed()).toBe(true);
        expect(value).toBe(false);
        done();
      });
      component.close();
    });
  });

  describe('toggleToolbar()', () => {
    it('should toggle toolbarCollapsed state from false to true', () => {
      component.toolbarCollapsed.set(false);
      component.toggleToolbar();
      expect(component.toolbarCollapsed()).toBe(true);
    });

    it('should toggle toolbarCollapsed state from true to false', () => {
      component.toolbarCollapsed.set(true);
      component.toggleToolbar();
      expect(component.toolbarCollapsed()).toBe(false);
    });

    it('should save collapsed state to localStorage', () => {
      component.toolbarCollapsed.set(false);
      component.toggleToolbar();
      expect(localStorage.getItem('bom-panel-collapsed')).toBe('true');
    });

    it('should emit inverted collapsed state', (done) => {
      component.toolbarCollapsed.set(false);
      component.isOpen.subscribe((value) => {
        expect(value).toBe(false); // After toggle, collapsed=true means isOpen=false
        done();
      });
      component.toggleToolbar();
    });

    it('should emit correct values when toggling twice', (done) => {
      component.toolbarCollapsed.set(false);
      let emitCount = 0;
      component.isOpen.subscribe((value) => {
        emitCount++;
        if (emitCount === 1) {
          expect(value).toBe(false); // First toggle: false→true, emit false
          component.toggleToolbar();
        } else if (emitCount === 2) {
          expect(value).toBe(true); // Second toggle: true→false, emit true
          done();
        }
      });
      component.toggleToolbar();
    });

    it('should update localStorage on each toggle', () => {
      component.toolbarCollapsed.set(false);
      component.toggleToolbar();
      expect(localStorage.getItem('bom-panel-collapsed')).toBe('true');
      component.toggleToolbar();
      expect(localStorage.getItem('bom-panel-collapsed')).toBe('false');
    });
  });

  describe('ngOnInit()', () => {
    it('should clamp panel width to max 1200px', () => {
      localStorage.setItem('bom-panel-width', '1500');
      const newFixture = TestBed.createComponent(SidePanelComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.ngOnInit();
      expect(newComponent.panelWidth()).toBe(1200);
    });

    it('should keep panel width if within bounds', () => {
      localStorage.setItem('bom-panel-width', '800');
      const newFixture = TestBed.createComponent(SidePanelComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.ngOnInit();
      expect(newComponent.panelWidth()).toBe(800);
    });

    it('should save clamped width to localStorage', () => {
      localStorage.setItem('bom-panel-width', '1500');
      const newFixture = TestBed.createComponent(SidePanelComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.ngOnInit();
      expect(localStorage.getItem('bom-panel-width')).toBe('1200');
    });
  });

  describe('onPanelResize()', () => {
    it('should update panel width', () => {
      component.panelWidth.set(500);
      component.onPanelResize({ width: 700 });
      expect(component.panelWidth()).toBe(700);
    });

    it('should clamp width to max 1200px', () => {
      component.onPanelResize({ width: 1500 });
      expect(component.panelWidth()).toBe(1200);
    });

    it('should save width to localStorage', () => {
      component.onPanelResize({ width: 800 });
      expect(localStorage.getItem('bom-panel-width')).toBe('800');
    });

    it('should not update if width is undefined', () => {
      component.panelWidth.set(600);
      component.onPanelResize({});
      expect(component.panelWidth()).toBe(600);
    });

    it('should not update if width is zero (falsy)', () => {
      const initialWidth = component.panelWidth();
      component.onPanelResize({ width: 0 });
      expect(component.panelWidth()).toBe(initialWidth);
      expect(localStorage.getItem('bom-panel-width')).not.toBe('0');
    });

    it('should handle missing panel element in onPanelResize', () => {
      // Temporarily remove the panel element
      const panelElement = fixture.debugElement.query(By.css('.side-panel'));
      if (panelElement) {
        panelElement.nativeElement.remove();
      }

      expect(() => {
        component.onPanelResize({ width: 400 });
      }).not.toThrow();
    });
  });

  describe('loadBOM()', () => {
    it('should emit retry event', (done) => {
      component.retry.subscribe(() => {
        done();
      });

      component.loadBOM();
    });

    it('should not mutate error input', () => {
      component.error = 'Some error message';
      component.loadBOM();
      expect(component.error).toBe('Some error message');
    });

    it('should handle localStorage errors gracefully in loadBOM', () => {
      const originalGetItem = Storage.prototype.getItem;
      Storage.prototype.getItem = jest.fn().mockImplementation(() => {
        throw new Error('localStorage not available');
      });

      expect(() => {
        component.loadBOM();
      }).not.toThrow();

      Storage.prototype.getItem = originalGetItem;
    });

    it('should handle invalid JSON in localStorage for loadBOM', () => {
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem');
      getItemSpy.mockReturnValue('invalid json string');

      expect(() => {
        component.loadBOM();
      }).not.toThrow();

      getItemSpy.mockRestore();
    });
  });

  describe('formatWeight()', () => {
    it('should format weight with 2 decimal places and lb suffix', () => {
      const result = component.formatWeight(10.025);
      expect(result).toBe('10.03 lb');
    });

    it('should handle whole numbers', () => {
      const result = component.formatWeight(50);
      expect(result).toBe('50.00 lb');
    });

    it('should format large numbers with thousand separators', () => {
      const result = component.formatWeight(1250.5);
      expect(result).toBe('1,250.50 lb');
    });

    it('should return dash for undefined', () => {
      const result = component.formatWeight(undefined);
      expect(result).toBe('-');
    });

    it('should return dash for null', () => {
      const result = component.formatWeight(null as any);
      expect(result).toBe('-');
    });

    it('should handle zero', () => {
      const result = component.formatWeight(0);
      expect(result).toBe('0.00 lb');
    });

    it('should handle very small numbers', () => {
      const result = component.formatWeight(0.001);
      expect(result).toBe('0.00 lb');
    });
  });

  describe('formatLength()', () => {
    it('should format length with 2 decimal places and ft suffix', () => {
      const result = component.formatLength(5.5);
      expect(result).toBe('5.50 ft');
    });

    it('should handle whole numbers', () => {
      const result = component.formatLength(10);
      expect(result).toBe('10.00 ft');
    });

    it('should format large numbers with thousand separators', () => {
      const result = component.formatLength(1500.75);
      expect(result).toBe('1,500.75 ft');
    });

    it('should return dash for undefined', () => {
      const result = component.formatLength(undefined);
      expect(result).toBe('-');
    });

    it('should return dash for null', () => {
      const result = component.formatLength(null as any);
      expect(result).toBe('-');
    });

    it('should handle zero', () => {
      const result = component.formatLength(0);
      expect(result).toBe('0.00 ft');
    });

    it('should handle decimal precision', () => {
      const result = component.formatLength(3.14159);
      expect(result).toBe('3.14 ft');
    });
  });

  describe('Input Properties', () => {
    it('should accept and store items', () => {
      component.items = mockBOMItems;
      expect(component.items).toEqual(mockBOMItems);
      expect(component.items.length).toBe(2);
    });

    it('should accept loading state', () => {
      component.loading = true;
      expect(component.loading).toBe(true);
    });

    it('should accept error message', () => {
      const errorMsg = 'Failed to load BOM data';
      component.error = errorMsg;
      expect(component.error).toBe(errorMsg);
    });
  });

  describe('Output Events', () => {
    it('should emit isOpen event', (done) => {
      component.isOpen.subscribe((isOpen) => {
        expect(isOpen).toBe(true);
        done();
      });
      component.isOpen.emit(true);
    });

    it('should emit retry event', (done) => {
      component.retry.subscribe(() => {
        done();
      });
      component.retry.emit();
    });
  });

  describe('onExportGrid()', () => {
    let mockWorkbook: any;

    beforeEach(() => {
      // Reset all mocks
      jest.clearAllMocks();

      // Setup mock workbook
      mockWorkbook = {
        addWorksheet: jest.fn().mockReturnValue({}),
        csv: {
          writeBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(8)),
        },
      };

      // Mock the Workbook constructor
      const { Workbook } = require('exceljs');
      (Workbook as jest.Mock).mockImplementation(() => mockWorkbook);

      // Mock exportDataGrid
      const { exportDataGrid } = require('devextreme/excel_exporter');
      (exportDataGrid as jest.Mock).mockResolvedValue(undefined);

      // Mock saveAs
      const saveAs = require('file-saver').default;
      (saveAs as jest.Mock).mockImplementation(() => {});
    });

    it('should create a new workbook and worksheet', async () => {
      await component.onExportGrid();

      expect(mockWorkbook.addWorksheet).toHaveBeenCalled();
    });

    it('should call exportDataGrid with correct parameters', async () => {
      const { exportDataGrid } = require('devextreme/excel_exporter');

      await component.onExportGrid();

      expect(exportDataGrid).toHaveBeenCalled();
      const callArgs = (exportDataGrid as jest.Mock).mock.calls[0][0];
      expect(callArgs).toHaveProperty('component');
      expect(callArgs).toHaveProperty('worksheet');
      expect(callArgs.autoFilterEnabled).toBe(true);
    });

    it('should write workbook as CSV buffer', async () => {
      await component.onExportGrid();

      expect(mockWorkbook.csv.writeBuffer).toHaveBeenCalled();
    });

    it('should save file with correct filename format', async () => {
      const saveAs = require('file-saver').default;

      // Mock current date
      const mockDate = new Date('2024-03-15T10:30:00Z');
      jest.useFakeTimers();
      jest.setSystemTime(mockDate);

      await component.onExportGrid();

      expect(saveAs).toHaveBeenCalled();
      const callArgs = (saveAs as jest.Mock).mock.calls[0];
      const blob = callArgs[0];
      const filename = callArgs[1];

      expect(blob instanceof Blob).toBe(true);
      expect(blob.type).toBe('application/octet-stream');
      expect(filename).toBe('bom-export-2024-03-15.csv');

      jest.useRealTimers();
    });

    it('should save file with current date in filename', async () => {
      const saveAs = require('file-saver').default;

      // Mock a different date
      const mockDate = new Date('2025-12-25T15:45:00Z');
      jest.useFakeTimers();
      jest.setSystemTime(mockDate);

      await component.onExportGrid();

      const filename = (saveAs as jest.Mock).mock.calls[0][1];
      expect(filename).toBe('bom-export-2025-12-25.csv');

      jest.useRealTimers();
    });

    it('should create blob with correct buffer content', async () => {
      const saveAs = require('file-saver').default;
      const mockBuffer = new ArrayBuffer(16);
      mockWorkbook.csv.writeBuffer.mockResolvedValue(mockBuffer);

      await component.onExportGrid();

      const blob = (saveAs as jest.Mock).mock.calls[0][0];
      expect(blob instanceof Blob).toBe(true);
      expect(blob.size).toBeGreaterThan(0);
    });

    it('should handle export process in correct sequence', async () => {
      const callOrder: string[] = [];
      const { exportDataGrid } = require('devextreme/excel_exporter');
      const saveAs = require('file-saver').default;

      mockWorkbook.addWorksheet.mockImplementation(() => {
        callOrder.push('addWorksheet');
        return {};
      });

      (exportDataGrid as jest.Mock).mockImplementation(() => {
        callOrder.push('exportDataGrid');
        return Promise.resolve();
      });

      mockWorkbook.csv.writeBuffer.mockImplementation(() => {
        callOrder.push('writeBuffer');
        return Promise.resolve(new ArrayBuffer(8));
      });

      (saveAs as jest.Mock).mockImplementation(() => {
        callOrder.push('saveAs');
      });

      await component.onExportGrid();

      expect(callOrder).toEqual(['addWorksheet', 'exportDataGrid', 'writeBuffer', 'saveAs']);
    });
  });

  describe('Integration Tests', () => {
    it('should handle full open-close cycle', () => {
      // Start closed
      component.toolbarCollapsed.set(true);
      expect(component.toolbarCollapsed()).toBe(true);
      expect(localStorage.getItem('bom-panel-collapsed')).toBeNull();

      // Open
      component.toggleToolbar();
      expect(component.toolbarCollapsed()).toBe(false);
      expect(localStorage.getItem('bom-panel-collapsed')).toBe('false');

      // Close via toggle
      component.toggleToolbar();
      expect(component.toolbarCollapsed()).toBe(true);
      expect(localStorage.getItem('bom-panel-collapsed')).toBe('true');

      // Close via close() method
      component.toolbarCollapsed.set(false);
      component.close();
      expect(component.toolbarCollapsed()).toBe(true);
      expect(localStorage.getItem('bom-panel-collapsed')).toBe('true');
    });

    it('should handle error state and retry', () => {
      component.error = 'Network error';
      expect(component.error).toBe('Network error');

      component.loadBOM();
      expect(component.error).toBe('Network error');
    });
  });

  describe('toggleColumnChooser', () => {
    let mockDataGrid: any;

    beforeEach(() => {
      // Mock the dataGrid and its instance
      mockDataGrid = {
        instance: {
          showColumnChooser: jest.fn(),
          hideColumnChooser: jest.fn(),
          getView: jest.fn()
        }
      };
      component.dataGrid = mockDataGrid;
    });

    it('should call showColumnChooser when dataGrid is available', () => {
      component.toggleColumnChooser();

      expect(component.dataGrid.instance.showColumnChooser).toHaveBeenCalled();
    });

    it('should not execute if dataGrid instance is not available', () => {
      component.dataGrid = undefined as any;

      // Should not throw error
      expect(() => component.toggleColumnChooser()).not.toThrow();
    });
  });

  it('should clear timeout when component is destroyed during ensureColumnChooserCloseButton', fakeAsync(() => {
    fixture.detectChanges();

    component.toggleColumnChooser(); // This starts the timeout

    // Destroy the component before timeout completes
    fixture.destroy();
    tick(100);

    // Should not throw any errors
  }));

  describe('ensureColumnChooserCloseButton', () => {
    let mockDataGrid: any;

    beforeEach(() => {
      mockDataGrid = {
        instance: {
          showColumnChooser: jest.fn(),
          hideColumnChooser: jest.fn(),
          getView: jest.fn()
        }
      };
      component.dataGrid = mockDataGrid;
    });

    

    it('should handle case when column chooser popup content is not available', fakeAsync(() => {
      fixture.detectChanges();

      mockDataGrid.instance.getView = jest.fn().mockReturnValue({
        columnHeadersView: {
          getColumnChooser: jest.fn().mockReturnValue({
            content: () => null
          })
        }
      });

      expect(() => {
        component.toggleColumnChooser();
        tick(100);
      }).not.toThrow();
    }));

    it('should not add duplicate close button if one already exists', fakeAsync(() => {
      fixture.detectChanges();

      const existingCloseButton = document.createElement('button');
      const mockColumnChooserPopup = {
        content: () => ({
          querySelector: jest.fn().mockReturnValue({
            querySelector: jest.fn().mockReturnValue(existingCloseButton), // Existing close button
            insertAdjacentHTML: jest.fn()
          })
        })
      };

      mockDataGrid.instance.getView = jest.fn().mockReturnValue({
        columnHeadersView: {
          getColumnChooser: jest.fn().mockReturnValue(mockColumnChooserPopup)
        }
      });

      component.toggleColumnChooser();
      tick(100);

      expect(mockColumnChooserPopup.content().querySelector().insertAdjacentHTML).not.toHaveBeenCalled();
    }));
  });
});
