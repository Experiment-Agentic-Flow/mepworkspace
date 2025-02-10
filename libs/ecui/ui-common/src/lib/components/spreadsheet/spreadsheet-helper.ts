import { PrintDocument, escapeHtml } from '@mescius/wijmo';
import { FlexGrid, HeadersVisibility, GridPanel, Column } from '@mescius/wijmo.grid';
// Add below to package.json (may not need the grid one if converting grid to table)
/*"@mescius/wijmo.xlsx": "5.20193.646",
    "@mescius/wijmo.pdf": "5.20193.646",
    "@mescius/wijmo.grid.pdf": "5.20193.646",
    "@mescius/wijmo.olap": "5.20193.646",*/
// Then run npm update to get these
import * as wjcXlsx from '@mescius/wijmo.xlsx';
/*import * as pdf from '@mescius/wijmo.pdf';
import * as gridPdf from '@mescius/wijmo.grid.pdf';
import * as wijmo from '@mescius/wijmo';*/

import { SpreadsheetComponent } from './spreadsheet.component';
import { CssStyleOverride } from "./view/view-rec-manager";
import { GridCellType, ViewGroupRow, ViewRow } from "./view/view-row";
import { ViewGroupRec, ViewRecGroupType } from "./view/view-rec";
import { PrintOptions } from "./print-option/print-options";

// Helper to print and export grid
export class SpreadsheetHelper {
    private itemStyleInitialValues = CssStyleOverride.initialValues();
    public styleKeys = Object.keys(this.itemStyleInitialValues);
    public rowStylesByStyleName: { [ name: string]: CssStyleOverride };
    public readonly styleNameTemplate = "ssrs-";//"spreadsheet-row-style-";
    public styleNameTemplateIndex = 0;

    // Printing
    // Example: https://www.grapecity.com/wijmo/demos/Core/PrintDocument/angular
    public printOptions = new PrintOptions();
    private cellPaddingRight = "6px";      
    private blankRowLineHeight = "20px";      

    constructor(private spreadsheet: SpreadsheetComponent) {
    }

    // rather than dump out a lot of style data per cell, we create a set of named styles to carry
    // that information - much more compact.
    findOrAddStyleName(styleToFindOrAdd: CssStyleOverride): string {
        let styleNameFoundOrAdded = "";
        let styleNames = Object.keys(this.rowStylesByStyleName);
        for (let styleName of styleNames) {
            const rowStyle = this.rowStylesByStyleName[styleName];
            let same = this.styleKeys.every(prop => rowStyle[prop] === styleToFindOrAdd[prop]);
            if (same) {
                styleNameFoundOrAdded = styleName;
                break;
            }
        }

        if ( ! styleNameFoundOrAdded) {
            styleNameFoundOrAdded = this.styleNameTemplate + this.styleNameTemplateIndex;
            ++this.styleNameTemplateIndex;
            this.rowStylesByStyleName[styleNameFoundOrAdded] = styleToFindOrAdd;
        }

        return styleNameFoundOrAdded;
    }

    print(name: string, functors: IPrintExportFunctors = undefined) {
        const options = { title: name, copyCss: false }
        const doc = new PrintDocument(options);

        // Add CSS explicitly (since we can't use copyCss in jsfiddle)
        doc.append('<link href="https://maxcdn.bootstrapcdn.com/bootstrap/3.3.7/css/bootstrap.min.css" rel="stylesheet">');
        doc.append('<link href="https://cdn.grapecity.com/wijmo/5.latest/styles/wijmo.min.css" rel="stylesheet">');

        // Issue: https://stackoverflow.com/questions/36322109/chrome-printing-website-missing-layout-options
        // Added @page to styles.css of the app

        this.printDoc(doc, functors);

        // Print the document
        doc.print();
    }

    initForDoc() {
        this.rowStylesByStyleName = {};
        this.styleNameTemplateIndex = 0;
    }

    // For others to call esp. when grid is embedded elsewhere
    printDoc(doc: PrintDocument, functors: IPrintExportFunctors = undefined) {
        this.initForDoc();

        const tbl = this.renderTable(this.spreadsheet?.flexGrid, functors);
        const styles = this.renderStyles(this.rowStylesByStyleName);
        const html = "<!DOCTYPE HTML><head><title>Print</title></head>" + styles + tbl;
        console.log(html);

        doc.append(html);
        // Or just use the grid
        //doc.append(this.flexGrid.hostElement.innerHTML);
    }

    public renderStyles(rowStyles: { [ name: string]: CssStyleOverride }): string {
        let styleBlock = "<style> ";

        Object.keys(rowStyles).forEach(styleName => {
            const rowStyle = rowStyles[styleName];
            styleBlock += "." + styleName + " {";
            Object.keys(rowStyle).forEach(prop => {
                if (rowStyle[prop]) {
                    let cssName = CssStyleOverride.cssPropNameToStyleName(prop);
                    styleBlock += " " + cssName + ": " + rowStyle[prop] + "; ";
                }
            });

            styleBlock += " } ";

        });

        styleBlock += "</style>";

        return styleBlock;
    }

        // tslint:disable: no-bitwise
    // custom grid rendering function: renders grid as a table
    public renderTable(flex: FlexGrid, functors: IPrintExportFunctors = undefined) {
        // start table
        let tbl = '<table>';

        // headers always visible
        tbl += '<thead>';
        if (flex) {
            for (let r = 0; r < flex.columnHeaders.rows.length; r++) {
                tbl += this.renderHeader(flex.columnHeaders);
            }
        }

        tbl += '</thead>';

        // body
        tbl += '<tbody>';

        if (flex) {
            let rows = flex.rows.filter(row => this.spreadsheet.isDataRow(row));
            for (let r = 0; r < rows.length; r++) {
                const row = rows[r];
                const viewRow = this.spreadsheet.viewState.viewTable.getRowByIndex(r);

                if (!functors || !functors.itemExcludedFunc(row.dataItem)) {
                    if (functors) 
                      functors.beforePrintFunc(row.dataItem);

                    tbl += this.renderRow(flex.cells, viewRow);
                    if (functors) 
                      functors.afterPrintFunc(row.dataItem);
                }
            }

            if (this.printOptions.includeGrandTotal) {
                const viewRow = this.spreadsheet.viewState.getFooterRow();
                // blank row before grand total
                tbl += this.renderRow(flex.columnFooters, undefined);

                tbl += this.renderRow(flex.columnFooters, viewRow, true);
            }
        }

        tbl += '</tbody>';

        // done
        tbl += '</table>';
        return tbl;
    }

    public isSeparatorRow(viewRow: ViewRow): boolean {
        let viewGroupRec = viewRow?.dataItem as ViewGroupRec;
        return viewGroupRec?.groupType === ViewRecGroupType.Separator;
    }

    public renderRow(panel: GridPanel, viewRow: ViewRow, isFooterRow = false) {
        const isBlankRow = ! viewRow;  
        const viewState = this.spreadsheet.viewState;
        const cellBorder = "1px solid #EEEEEE";

        let tr = "<tr>";

        panel.columns.forEach((col: Column, columnIndex: number) => {
            if (col.renderSize > 0 && columnIndex < this.spreadsheet.gridColumns.length) {
                const ci = this.spreadsheet.gridColumns[columnIndex];
                const cssStyle = {...this.itemStyleInitialValues} as CSSStyleDeclaration;
                let content = "";

                //cssStyle.width = col.renderSize + "px";
                cssStyle.paddingRight = this.cellPaddingRight;
                cssStyle.verticalAlign = "top";
                cssStyle.textAlign = ci.align;

                if (isBlankRow) {
                    cssStyle.paddingTop = this.blankRowLineHeight;
                } else if (this.isSeparatorRow(viewRow)) {
                    cssStyle.paddingTop = this.blankRowLineHeight;
                } else {
                    viewState.updateCssStyleForCell(cssStyle, panel.cellType, viewRow, ci);  
                    
                    if ( ! this.printOptions.indentLevels)
                      delete cssStyle.textIndent;

                    if ( ! this.printOptions.useSpreadsheetColors)
                      delete cssStyle.color;

                    const value = isFooterRow ? viewState.getFormattedGridFooterText(viewRow, ci) : viewState.getFormattedGridText(viewRow, ci);
                    
                    content = value;
                    
                    if (!viewRow.isContentHtml && !col.isContentHtml) {
                        content = escapeHtml(content);
                    }
                }

                if (this.printOptions.showGridlines) {
                    cssStyle.border = cellBorder;
                }

                const styleName = this.findOrAddStyleName(cssStyle);
                const styleAsText = `width:${col.renderSize}px`
                tr += `<td class="${styleName}" style="${styleAsText}">${content}</td>`;
            }
        });

        tr += '</tr>';

        return tr;
    }

    public renderHeader(panel: GridPanel) {
        let tr = "<tr>";
        const cellBorder = "1px solid #EEEEEE";
        const cssStyle = {...this.itemStyleInitialValues} as CSSStyleDeclaration;
        cssStyle.paddingRight = this.cellPaddingRight;
        cssStyle.verticalAlign = "top";
        cssStyle.textAlign = "center";
        cssStyle.border = cellBorder;

        panel.columns.forEach((col: Column, c: number) => {
            if (col.renderSize > 0 && c < this.spreadsheet.gridColumns.length) {
                const ci = this.spreadsheet.gridColumns[c];
                const styleName = this.findOrAddStyleName(cssStyle);
                const styleAsText = `width:${col.renderSize}px`

                tr += `<th class="${styleName}" style="${styleAsText};">${ci.label}</th>`;
            }
        });
      
      tr += '</tr>';
      return tr;
    }

    // Export
    export(name: string, functors: IPrintExportFunctors = undefined) {
        this.exportExcel(name, functors);
    }

    exportExcel(name: string, functors: IPrintExportFunctors = undefined) {
        const book = new wjcXlsx.Workbook();
        const sheet = new wjcXlsx.WorkSheet();

        book.sheets.push(sheet);
        this.exportExcelTable(this.spreadsheet?.flexGrid, sheet, functors);
        
        book.saveAsync(`${name}.xlsx`);
    }

    exportExcelTable(flex: FlexGrid, sheet: wjcXlsx.WorkSheet, functors: IPrintExportFunctors = undefined) {
        if ( ! flex)
          return;
      
        // headers
        for (let r = 0; r < flex.columnHeaders.rows.length; r++) {
            this.exportExcelRow(flex.columnHeaders, r, sheet);
        }

        let rows = flex.rows.filter(row => this.spreadsheet.isDataRow(row));
        for (let r = 0; r < rows.length; r++) {
            const row = rows[r];
            if (!functors || !functors.itemExcludedFunc(row.dataItem))
                this.exportExcelRow(flex.cells, r, sheet);
        }

        // blank row
        this.exportExcelRow(flex.columnFooters, -1, sheet);

        rows = flex.columnFooters.rows;
        for (let r = 0; r < rows.length; r++) {
            this.exportExcelRow(flex.columnFooters, r, sheet);
        }
    }

    private exportExcelRow(panel: GridPanel, r: number, sheet: wjcXlsx.WorkSheet) {
        const blankRow = r < 0;
        const row = panel.rows[r];

        //if (row.renderSize > 0) 
        {
            const bookRow = new wjcXlsx.WorkbookRow();
            sheet.rows.push(bookRow);

            panel.columns.forEach((col: Column, c: number) => {
                if (col.renderSize > 0 && c < this.spreadsheet.gridColumns.length) {
                    const bookCell = new wjcXlsx.WorkbookCell();
                    bookRow.cells.push(bookCell);
                    // TODO: Set col width?

                    if (blankRow) {
                      bookCell.value = "";                    
                    } else {
                      // get cell content
                      const ci = this.spreadsheet.gridColumns[c];
                      let content = panel.getCellData(r, c, true);

                      if (!row.isContentHtml && !col.isContentHtml) {
                          content = escapeHtml(content);
                      }

                      // add cell to row
                      // tslint:disable-next-line: triple-equals
                      if (panel.cellType == GridCellType.ColumnHeader) {
                          bookCell.value = content;
                      } else {
                          // tslint:disable-next-line: triple-equals
                          const value = panel.cellType == GridCellType.Cell?
                              this.spreadsheet.viewState.getFormattedGridText(row, ci):
                              this.spreadsheet.viewState.getFormattedGridFooterText(row, ci);

                          if (value)
                              bookCell.value = value;
                          else
                              bookCell.value = content;
                      }
                  }
                }
            });
        }
    }
}

export interface IPrintExportFunctors {
    itemExcludedFunc: (dataItem: any) => boolean, 
    beforePrintFunc: (dataItem: any) => void,
    afterPrintFunc: (dataItem: any) => void
}