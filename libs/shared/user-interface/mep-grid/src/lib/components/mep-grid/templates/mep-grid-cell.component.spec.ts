import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Pipe, PipeTransform } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MepGridCellComponent } from './mep-grid-cell.component';
import { MEPExtensionMethods } from '../extensions/extension-methods';
import { amberCellNotificationOption, MEPCellNotificationOptions } from '../options/mep-cell-notification-options';
import { MockPipe } from 'ng-mocks';
import { TranslocoDecimalPipe, TranslocoLocaleModule } from '@jsverse/transloco-locale';

describe('MepGridCellComponent', () => {
  let component: MepGridCellComponent;
  let fixture: ComponentFixture<MepGridCellComponent>;
  let mockPipeTransform: jest.Mock;

  // Helper function to create component with specific configuration
  function createComponent(config: {
    cellText?: string;
    rowData?: any;
    rowIndex?: number;
    column?: any;
    cellType?: 'text' | 'number';
    minFractionDigits?: number;
    maxFractionDigits?: number;
    extensions?: MEPExtensionMethods;
  }): void {
    fixture.componentRef.setInput('cellText', config.cellText ?? '');
    fixture.componentRef.setInput('rowData', config.rowData);
    fixture.componentRef.setInput('rowIndex', config.rowIndex ?? 0);
    fixture.componentRef.setInput('column', config.column);
    fixture.componentRef.setInput('cellType', config.cellType ?? 'text');
    fixture.componentRef.setInput('minFractionDigits', config.minFractionDigits ?? 1);
    fixture.componentRef.setInput('maxFractionDigits', config.maxFractionDigits ?? 1);
    fixture.componentRef.setInput('extensions', config.extensions ?? ({} as MEPExtensionMethods));

    fixture.detectChanges();
  }

  // Helper function to query cell content by data-test-field
  function getCellContent(dataField: string): HTMLElement | null {
    const debugElement = fixture.debugElement.query(By.css(`[data-test-field='${dataField}']`));
    return debugElement?.nativeElement ?? null;
  }

  // Helper function to check if element has CSS class
  function hasCssClass(element: HTMLElement | null, className: string): boolean {
    return element?.classList.contains(className) ?? false;
  }

  beforeEach(async () => {
    mockPipeTransform = jest.fn((value: any, options: any) => {
      const num = parseFloat(value);
      return isNaN(num) ? value : num.toFixed(1);
    });

    await TestBed.configureTestingModule({
      imports: [
        MepGridCellComponent,
        MockPipe(TranslocoDecimalPipe, mockPipeTransform),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    })
      .overrideComponent(MepGridCellComponent, {
        remove: { imports: [TranslocoLocaleModule] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(MepGridCellComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    mockPipeTransform.mockClear();
  });

  describe('Value Rendering', () => {
    it('should render "text" cell type correctly', () => {
      createComponent({
        cellText: 'Test Value',
        cellType: 'text',
        column: { dataField: 'stringField' },
      });

      const cellElement = getCellContent('stringField');
      expect(cellElement?.textContent?.trim()).toBe('Test Value');
    });

    it('should render "number" cell type with default fraction digits', () => {
      createComponent({
        cellText: '1234.56',
        cellType: 'number',
        column: { dataField: 'numberField' },
      });

      const cellElement = getCellContent('numberField');
      expect(cellElement).toBeTruthy();
      // Number should be formatted (exact format depends on transloco pipe)
      expect(cellElement?.textContent?.trim()).toContain('1234');
    });

    it('should render "number" cell type with custom fraction digits', () => {
      createComponent({
        cellText: '1234.567',
        cellType: 'number',
        minFractionDigits: 2,
        maxFractionDigits: 3,
        column: { dataField: 'customNumberField' },
      });

      const cellElement = getCellContent('customNumberField');
      expect(cellElement).toBeTruthy();
      expect(cellElement?.textContent?.trim()).toContain('1234');
    });

    it('should call translocoDecimal pipe with default fraction digits for number type', () => {
      createComponent({
        cellText: '123.45',
        cellType: 'number',
        column: { dataField: 'numberField' },
      });

      expect(mockPipeTransform).toHaveBeenCalledWith('123.45', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    });

    it('should call translocoDecimal pipe with custom fraction digits', () => {
      createComponent({
        cellText: '999.999',
        cellType: 'number',
        minFractionDigits: 2,
        maxFractionDigits: 4,
        column: { dataField: 'customField' },
      });

      expect(mockPipeTransform).toHaveBeenCalledWith('999.999', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
    });

    it('should NOT call translocoDecimal pipe for "text" type', () => {
      createComponent({
        cellText: 'Some Text',
        cellType: 'text',
        column: { dataField: 'stringField' },
      });

      expect(mockPipeTransform).not.toHaveBeenCalled();
    });
  });

  describe('Manual Change Indicator', () => {
    it("should apply 'cell-value-manually-changed' CSS class when field is manually changed", () => {
      createComponent({
        cellText: 'Changed Value',
        rowData: { testFieldManuallyChanged: true },
        column: { dataField: 'testField' },
      });

      const cellElement = getCellContent('testField');
      expect(hasCssClass(cellElement, 'cell-value-manually-changed')).toBe(true);
    });

    it("should NOT apply 'cell-value-manually-changed' CSS class when field is not manually changed", () => {
      createComponent({
        cellText: 'Unchanged Value',
        rowData: { testFieldManuallyChanged: false },
        column: { dataField: 'testField' },
      });

      const cellElement = getCellContent('testField');
      expect(hasCssClass(cellElement, 'cell-value-manually-changed')).toBe(false);
    });

    it("should NOT apply 'cell-value-manually-changed' CSS class when flag is missing", () => {
      createComponent({
        cellText: 'Value',
        rowData: {},
        column: { dataField: 'testField' },
      });

      const cellElement = getCellContent('testField');
      expect(hasCssClass(cellElement, 'cell-value-manually-changed')).toBe(false);
    });

    it("should NOT apply 'cell-value-manually-changed' CSS class when data is undefined", () => {
      createComponent({
        cellText: 'Value',
        rowData: null,
        column: { dataField: 'testField' },
      });

      const cellElement = getCellContent('testField');
      expect(hasCssClass(cellElement, 'cell-value-manually-changed')).toBe(false);
     });
  });

  describe('Cell Notifications', () => {
    it('should set cellNotificationOption when extensions.showCellNotification is provided', () => {
      const mockNotificationOption: MEPCellNotificationOptions = amberCellNotificationOption();

      const mockExtensions: MEPExtensionMethods = {
        showCellNotification: jest.fn().mockReturnValue(mockNotificationOption),
      } as any;

      createComponent({
        cellText: 'Test',
        rowData: { id: 1 },
        column: { dataField: 'testField' },
        extensions: mockExtensions,
      });

      expect(component.cellNotificationOption()).toEqual(mockNotificationOption);
    });

    it('should handle missing extensions', () => {
      expect(() => {
        createComponent({
          cellText: 'Test',
          rowData: { id: 1 },
          column: { dataField: 'testField' },
          extensions: undefined,
        });
      }).not.toThrow();

      expect(component.cellNotificationOption()).toBeNull();
    });

    it('should pass correct data to showCellNotification callback', () => {
      const mockRowData = { id: 1, name: 'Test' };
      const mockColumn = { dataField: 'name' };
      const showCellNotificationSpy = jest.fn().mockReturnValue(null);

      const mockExtensions: MEPExtensionMethods = {
        showCellNotification: showCellNotificationSpy,
      } as any;

      createComponent({
        cellText: 'Test',
        rowData: mockRowData,
        column: mockColumn,
        extensions: mockExtensions,
      });

      expect(showCellNotificationSpy).toHaveBeenCalledWith({
        data: mockRowData,
        column: mockColumn,
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle null cellText', () => {
      expect(() => {
        createComponent({
          cellText: null as any,
          column: { dataField: 'nullField' },
        });
      }).not.toThrow();

      const cellElement = getCellContent('nullField');
      expect(cellElement).toBeTruthy();
    });

    it('should handle undefined cellText', () => {
      expect(() => {
        createComponent({
          cellText: undefined as any,
          column: { dataField: 'undefinedField' },
        });
      }).not.toThrow();

      const cellElement = getCellContent('undefinedField');
      expect(cellElement).toBeTruthy();
    });

    it('should handle empty string cellText', () => {
      createComponent({
        cellText: '',
        column: { dataField: 'emptyField' },
      });

      const cellElement = getCellContent('emptyField');
      expect(cellElement).toBeTruthy();
      expect(cellElement?.textContent?.trim()).toBe('');
    });
  });

  describe('Data Test Attributes', () => {
    it('should set data-test-row and data-test-field attributes', () => {
      createComponent({
        cellText: 'Attribute Test',
        rowData: {},
        rowIndex: 5,
        column: { dataField: 'attrField' },
      });
      fixture.componentRef.setInput('rowIndex', 5);
      fixture.detectChanges();

      const cellElement = getCellContent('attrField');
      expect(cellElement?.getAttribute('data-test-row')).toBe('5');
      expect(cellElement?.getAttribute('data-test-field')).toBe('attrField');
    });
  });

  describe('Tooltip', () => {
    it('should show tooltip with formatted text value', () => {
      createComponent({
        cellText: 'Tooltip Text',
        cellType: 'text',
        column: { dataField: 'textField' },
      });

      const cellElement = getCellContent('textField');
      expect(cellElement?.getAttribute('title')).toBe('Tooltip Text');
    });

    it('should show tooltip with formatted number value', () => {
      createComponent({
        cellText: '1234.56',
        cellType: 'number',
        column: { dataField: 'numberField' },
      });

      const cellElement = getCellContent('numberField');
      expect(cellElement?.getAttribute('title')).toBe('1234.6');
    });

    it('should handle null cellText', () => {
      createComponent({
        cellText: null as any,
        cellType: 'text',
        column: { dataField: 'nullField' },
      });

      const cellElement = getCellContent('nullField');
      expect(cellElement?.hasAttribute('title')).toBe(true);
    });

    it('should NOT show a tooltip when showTooltip is false', () => {
      createComponent({
        cellText: 'No Tooltip',
        cellType: 'text',
        column: { dataField: 'textField' },
      });
      fixture.componentRef.setInput('showTooltip', false);
      fixture.detectChanges();

      const cellElement = getCellContent('textField');
      expect(cellElement?.getAttribute('title')).toBeNull();
    });
  });

  describe('Text Truncate CSS Class', () => {
    it('should apply text-truncate class for "text" cell type', () => {
      createComponent({
        cellText: 'Long text that should be truncated',
        cellType: 'text',
        column: { dataField: 'textField' },
      });

      const cellElement = getCellContent('textField');
      expect(hasCssClass(cellElement, 'text-truncate')).toBe(true);
    });

    it('should NOT apply text-truncate class for "number" cell type', () => {
      createComponent({
        cellText: '123456789.99',
        cellType: 'number',
        column: { dataField: 'numberField' },
      });

      const cellElement = getCellContent('numberField');
      expect(hasCssClass(cellElement, 'text-truncate')).toBe(false);
    });
  });
});
