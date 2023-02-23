/* DEV TODO: Uncomment when needed
import { Component, ViewChild } from '@angular/core';
import { TextInputLogic } from 'libs/ui-common/src/lib/components/textinput/logic/TextInputLogic';
import { UnitService } from '@twineworkspace/ecui/shared/units/data-access';
import { UnitSearchProvider, SuggestionSelection } from 'libs/ui-common/src/lib/components/autoComplete/SearchProviders';
import { FieldUtils } from '@twineworkspace/utils-common';
import { WjAutoComplete, WjComboBox } from '@grapecity/wijmo.angular2.input';
import { FlexGrid, Row, SelectionMode, CellRangeEventArgs, FormatItemEventArgs, CellRange } from '@grapecity/wijmo.grid'
import { UnitDto } from '@twineworkspace/shared/units/data-access';

// TODO: Delete when done
// Test component to compare auto-complete controls and more; internal use only
@Component({
  // tslint:disable-next-line: component-selector
  selector: 'auto-compare',
  templateUrl: './auto-compare.component.html',
  styleUrls: ['./auto-compare.component.css']
})
export class AutoCompareComponent {
  @ViewChild('wijmoAuto', { static: true }) wijmoAuto: WjAutoComplete;
  @ViewChild('flex') flexGrid: FlexGrid;
  @ViewChild('wijmoAuto1', { static: false }) wijmoAuto1: WjAutoComplete;
  @ViewChild('wijmoCombo', { static: false }) wijmoCombo: WjComboBox;
  @ViewChild('flex1') flexGrid1: FlexGrid;

  units: UnitDto[] = [];
  unitLogic = new TextInputLogic();
  unitSearchProvider = new UnitSearchProvider();
  simpleUnit: UnitDto;
  hasError = false;
  private focused = false;

  constructor(private readonly unitService: UnitService) {
    this.unitLogic.showError = false;
    this.unitLogic.value = '';
  }

  ngOnInit() {
    this.unitService.getUnitsMetaData().subscribe(data => {
      this.units = data.uom;
      this.unitSearchProvider.setItems(this.units);

      this.unitLogic.value = this.units[0].code;
      //this.simpleUnit = this.units[0];
      this.wijmoAuto.selectedIndex = 0;
    });
    this.initData();
  }

  initData() {
    this.data = [];
    let te = new TestEntity('1', 'D1');
    this.data.push(te);
    te.taxable = true;
    te.unit = 'sqft';
    te.wbsCode = 'A1010';

    te = new TestEntity('2', 'D2');
    this.data.push(te);
    te.unit = 'm2';
    te.wbsCode = 'B2020';

    te = new TestEntity('3', 'D3');
    this.data.push(te);
    te.unit = 'm3';
    te.wbsCode = 'C3030';
  }

  onUnitSelected(selected: SuggestionSelection) {
    const value = this.unitSearchProvider.getSelectedValue(selected);
    this.unitLogic.value = value;
  }

  onUnitEntered() {
    this.unitLogic.errorCode = "";
    if (this.unitLogic.hasValue) {
      const value = this.unitSearchProvider.getEnteredValue(this.unitLogic.value);
      if (!value) {
        this.unitLogic.errorCode = 'noMatchesFound';
      }
    }
  }
  
  // Stuff for simple-text-input-with-auto-suggest-options
  getUnitSuggestions(value: string): UnitDto[] {
    value = value.toLowerCase();
    const suggestions = this.units
      // Filter to those units that contain the string value (case insensitive).
      .filter(swt => swt.code.toLowerCase().includes(value));

    if (suggestions.length > 0) {
      return suggestions.sort((a, b) => FieldUtils.compareStrings(a.code, b.code));
    }

    const noResults = new UnitDto();
    noResults.id = undefined;
    noResults.code = "No matches Found";

    return [noResults];
  }

  unitToStringFormatter(unit: UnitDto): string {
    return (unit && unit.code) || '';
  }

  onUnitSelectedSimple(unit: UnitDto | undefined) {
    this.simpleUnit = unit;
  }

  // Stuff for wj-auto-complete
  onFormatItem() {
    // Overwrite index if initial value isn't set
    this.wijmoAuto.selectedIndex = -1;
    this.updateFontStyle();
  }

  onSelectedIndexChanged() {
    //console.log("onSelectedIndexChanged", this.wijmoAuto.selectedIndex)
  }

  onTextChanged() {
    // TODO: Input validation
    this.hasError = this.wijmoAuto.text.length && this.countSuggestions === 0;
    this.updateFontStyle();
    this.updateBorderBottom();
  }

  onFocus(value: boolean) {
    this.focused = value;
    this.updateBorderBottom();
  }

  // TODO: Factor out as an input function
  private get countSuggestions(): number {
    const lower = this.wijmoAuto.text.toLowerCase();
    return this.units.filter(un => un.code.toLowerCase().includes(lower)).length;
  }

  private updateFontStyle() {
    this.wijmoAuto.inputElement.style.fontStyle = this.wijmoAuto.text.length > 0? 'normal' : 'italic';
  }

  private updateBorderBottom() {
    const elem = this.wijmoAuto.hostElement; // can use inputElement instead
    if (this.hasError) {
      elem.style.borderBottom = '2px solid #E72B2D';
    } else if (this.focused) {
      elem.style.borderBottom = '2px solid #009AD9';
    } else {
      // Just use Wijmo's border color
      elem.style.borderBottom = '2px solid rgba(0,0,0,.2)';
    }
  }

  // Grid
  columns: TestColumn[] = [];
  data: TestEntity[] = [];
  booleanComboBoxSource: {id: string; name: string}[] =  [ 
    { id: false.toString(), name: 'false'},
    { id: true.toString(), name: 'true'} 
  ];
  
  get selectionMode(): SelectionMode {
    return SelectionMode.MultiRange;
  }

  initializeGrid() {
    let tc = new TestColumn('id', 'ID');
    this.columns.push(tc);
    tc.readOnly = true;
    tc.width = 50;

    tc = new TestColumn('desc', 'Description');
    this.columns.push(tc);
    tc.width = 200;

    tc = new TestColumn('unit', 'Unit');
    this.columns.push(tc);
    tc.editorType = 'wj-auto-complete';
    tc.width = 110;

    tc = new TestColumn('taxable', 'Taxable');
    this.columns.push(tc);
    tc.editorType = 'wj-combo-box';
    tc.width = 110;

    tc = new TestColumn('wbsCode', 'WBS Code');
    this.columns.push(tc);
    tc.editorType = 'external';
    tc.readOnly = true;
    
    this.initData();

    this.flexGrid.rows.beginUpdate();
    this.data.forEach(te => {
      const row = new Row(te);
      this.flexGrid.rows.push(row);
    });
    this.flexGrid.rows.endUpdate();

    this.flexGrid.columnFooters.rows.beginUpdate();
    this.flexGrid.columnFooters.rows.push(new Row());
    this.flexGrid.columnFooters.rows.endUpdate();
  }

  getFormattedGridText(row: Row, column: TestColumn) {
    return row.dataItem[column.fieldName];
  }

  notCustomEditing(row: number, col: number): boolean {
    return row !== this.currentEditorRow || col !== this.currentEditorCol;
  }

  dblClickCell(rowIndex: number, column: TestColumn) {
    if (column.editorType === 'external') alert(`TODO: Use external editor for row ${rowIndex} and column ${column.fieldName}`);
  }

  onBeginningEdit(event: CellRangeEventArgs) {
    const column = this.columns[event.col];
    if (column.isCustom) {
      event.cancel = true;
      this.currentEditorRow = event.row;
      this.currentEditorCol = event.col;

      const isAutoComplete = column.editorType === 'wj-auto-complete';
      const index = isAutoComplete? this.getUnitIndex(event.row) : this.getTaxableIndex(event.row);

      setTimeout(() => {
        if (isAutoComplete) {
          if (this.wijmoAuto1) {
            this.wijmoAuto1.selectedIndex = index;
            this.wijmoAuto1.focus();
          }
        } else {
          if (this.wijmoCombo) {
            this.wijmoCombo.selectedIndex = index;
            this.wijmoCombo.focus();
          }
        }
      }, 250);
    } else {
      setTimeout(() => {
        if (this.flexGrid.activeEditor) 
          this.flexGrid.activeEditor.value = this.data[event.row][this.columns[event.col].fieldName];
      }, 1);
    }
  }

  onCellEditEnding(event: CellRangeEventArgs) {
    if (!event.cancel) {
      this.data[event.row][this.columns[event.col].fieldName] = this.flexGrid.activeEditor.value;
    }
  }

  onFocus1() {
    this.currentEditorRow = this.currentEditorCol = -1;
  }

  onFormatItem1() {
    // Overwrite index if initial value isn't set
    //this.wijmoAuto.selectedIndex = -1;
    //this.updateFontStyle();
  }

  getUnitIndex(rowIndex: number): number {
    const unit = this.data[rowIndex].unit;
    return this.units.findIndex(u => u.code === unit);
  }

  onSelectedIndexChanged1() {
    if (this.wijmoAuto1 && this.currentEditorRow !== -1) {
      const unit = this.units[this.wijmoAuto1.selectedIndex];
      this.data[this.currentEditorRow].unit = unit.code;
    }
  }

  getTaxableIndex(rowIndex: number): number {
    return this.data[rowIndex].taxable? 1 : 0;
  }

  onSelectedIndexChanged2() {
    if (this.wijmoCombo && this.currentEditorRow !== -1) {
      const pair = this.booleanComboBoxSource[this.wijmoCombo.selectedIndex];
      this.data[this.currentEditorRow].taxable = pair.id === 'true';
    }
  }

  onTextChanged1() {
    // TODO: Input validation
    //this.hasError = this.wijmoAuto.text.length && this.countSuggestions === 0;
    //this.updateFontStyle();
    //this.updateBorderBottom();
  }

  itemFormatter(event: FormatItemEventArgs) {
    /*const cell = event.cell;
    cell.style.backgroundColor = "";
    cell.style.color = "";
    cell.style.textIndent = "0px";
  }

  private currentEditorRow = -1;
  private currentEditorCol = -1;

  test() {
    //this.flexGrid1.select(0, 4);
    this.flexGrid1.select(new CellRange(0, 2));
    //this.flexGrid1.selection = new CellRange(0, 1);
    //this.flexGrid1.select(new CellRange(0, 0, 1, this.flexGrid1.columns.length - 1));
    // These doesn't work
    //this.flexGrid1.select(1);
  }

  onDoubleClickGrid(event: MouseEvent) {
    const sel = this.flexGrid1.selection;
    console.log("sel", sel.row, sel.col)
  }
}

class TestEntity {
  constructor(public id: string, public desc: string) {}
  unit: string;
  taxable: boolean = false;
  wbsCode: string;
}

class TestColumn {
  constructor(public fieldName: string,  public fieldDisplayName: string) {}

  readOnly = false;
  editorType: string;
  get isCustom(): boolean { return !!this.editorType && this.editorType.startsWith('wj') }
  width: number = 150;
}*/