import { PrintDocument, escapeHtml } from '@grapecity/wijmo';
import { FlexGrid, HeadersVisibility, GridPanel, Column } from '@grapecity/wijmo.grid';
// Add below to package.json (may not need the grid one if converting grid to table)
/*"@grapecity/wijmo.xlsx": "5.20193.646",
    "@grapecity/wijmo.pdf": "5.20193.646",
    "@grapecity/wijmo.grid.pdf": "5.20193.646",
    "@grapecity/wijmo.olap": "5.20193.646",*/
// Then run npm update to get these
import * as wjcXlsx from '@grapecity/wijmo.xlsx';
/*import * as pdf from '@grapecity/wijmo.pdf';
import * as gridPdf from '@grapecity/wijmo.grid.pdf';
import * as wijmo from '@grapecity/wijmo';*/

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
/*
    // this takes a CssStyle and convert the 
    public styleTextFromStyle(cssStyle: CSSStyleDeclaration, excludeCssKeys: string[] = []): string {
        let styleTexts: string[] = [];
        Object.keys(cssStyle).forEach(key => {
            if (cssStyle[key] && ! excludeCssKeys.includes(key)) {
                const cssStyleName = CssStyleOverride.cssPropNameToStyleName(key);
                styleTexts.push(cssStyleName + ":" + cssStyle[key]); 
            }
        });

        return styleTexts.join("; ");
    }    

    public renderTableNoClass(flex: FlexGrid, functors: IPrintExportFunctors = undefined) {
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
                if (!functors || !functors.itemExcludedFunc(row.dataItem)) {
                    if (functors) 
                      functors.beforePrintFunc(row.dataItem);

                    tbl += this.renderRow(flex.cells, r);
                    if (functors) 
                      functors.afterPrintFunc(row.dataItem);
                }
            }

            if (this.printOptions.includeGrandTotal) {
                // blank row before grand total
                tbl += this.renderRow(flex.columnFooters, -1);

                rows = flex.columnFooters.rows;
                for (let r = 0; r < rows.length; r++) {
                    tbl += this.renderRow(flex.columnFooters, r);
                }
            }
        }

        tbl += '</tbody>';

        // done
        tbl += '</table>';
        return tbl;
    }


    private renderRowNoClass(panel: GridPanel, rowIndex: number) {
        const blankRow = rowIndex < 0;
        const viewState = this.spreadsheet.viewState;
        const isFooterRow = panel.cellType === GridCellType.ColumnFooter;
        const cellBorder = 'border: 1px solid #EEEEEE';
        const excludeCssKeys: string[] = [];        
        const viewRow = isFooterRow || blankRow ? viewState.getFooterRow() : viewState.viewTable.getRowByIndex(rowIndex);

        if ( ! this.printOptions.indentLevels) 
          excludeCssKeys.push("textIndent");
        if ( ! this.printOptions.useSpreadsheetColors) 
          excludeCssKeys.push("color");

        let tr = "<tr>";

        panel.columns.forEach((col: Column, columnIndex: number) => {
            if (col.renderSize > 0 && columnIndex < this.spreadsheet.gridColumns.length) {
                const ci = this.spreadsheet.gridColumns[columnIndex];
                let styleText = `width:${col.renderSize}px; padding-right:${this.cellPaddingRight}; vertical-align:top; text-align:${ci.align}`;
                const cssStyle = {...this.itemStyleInitialValues} as CSSStyleDeclaration;
                let content = "";

                if (blankRow) {
                    styleText += `; padding-top: ${this.blankRowLineHeight}`;
                } else if (this.isSeparatorRow(viewRow)) {
                    styleText += `; padding-top: ${this.blankRowLineHeight}`;
                } else {
                    viewState.updateCssStyleForCell(cssStyle, panel.cellType, viewRow, ci);  
                    
                    const fromCssStyle = this.styleTextFromStyle(cssStyle, excludeCssKeys);
                    if (fromCssStyle)
                      styleText += "; " + fromCssStyle;

                    const value = isFooterRow ? this.spreadsheet.getFormattedGridFooterText(viewRow, ci) : viewState.getFormattedGridText(viewRow, ci);
                    
                    content = value;
                    
                    if (!viewRow.isContentHtml && !col.isContentHtml) {
                        content = escapeHtml(content);
                    }
                }

                if (this.printOptions.showGridlines) {
                    styleText += "; " + cellBorder;
                }

                tr += `<td style="${styleText}">${content}</td>`;
            }
        });

      tr += '</tr>';

      return tr;
  }

    private renderHeaderNoClass(panel: GridPanel) {
        let tr = "<tr>";

        panel.columns.forEach((col: Column, c: number) => {
            if (col.renderSize > 0 && c < this.spreadsheet.gridColumns.length) {
                const ci = this.spreadsheet.gridColumns[c];
                const styleAsText = `width:${col.renderSize}px; padding-right:${this.cellPaddingRight}px; vertical-align:top; text-align:center; border: 1px solid #EEEEEE`;
                tr += `<th style="${styleAsText};">${ci.label}</th>`;
            }
        });
      
      tr += '</tr>';
      return tr;
    }
*/
    // Export
    export(name: string, functors: IPrintExportFunctors = undefined) {
        this.exportExcel(name, functors);
    }

    // TODO: Uncomment when needed
    /*exportCsv(name: string) {
        //export selected cell range to CSV
        const csv = this.exportTable(this.flexGrid);
        this.exportFile(csv, `${name}.csv`);
    }

    private exportTable(flex: FlexGrid) {
        // start table
        let tbl = '';

        // headers
        for (let r = 0; r < flex.columnHeaders.rows.length; r++) {
            tbl += this.exportRow(flex.columnHeaders, r);
        }

        let rows = flex.rows.filter(row => this.isDataRow(row));
        for (let r = 0; r < rows.length; r++) {
            tbl += this.exportRow(flex.cells, r);
        }

        rows = flex.columnFooters.rows;
        for (let r = 0; r < rows.length; r++) {
        tbl += this.exportRow(flex.columnFooters, r);
        }
        return tbl;
    }

    private exportRow(panel: GridPanel, r: number) {
        let tr = '',
            // tslint:disable-next-line: prefer-const
            row = panel.rows[r];

        if (row.renderSize > 0) {
        panel.columns.forEach((col: Column, c: number) => {
            if (col.renderSize > 0) {
            if (c > 0) tr += ',';

            // get cell content
            const ci = this.gridColumns[c];
            let content = panel.getCellData(r, c, true);

            if (!row.isContentHtml && !col.isContentHtml) {
                content = escapeHtml(content);
            }

            // add cell to row
            if (panel.cellType === CellType.ColumnHeader) {
                tr += content;
            } else {
                const value = panel.cellType === CellType.Cell?
                this.viewState.getFormattedGridText(row, ci):
                this.getFormattedGridFooterText(row, ci);

                if (value)
                tr += value;
                else
                tr += content;
            }
            }
        });
        tr += '\r';
        }
        return tr;
    }

    //function for converting CSV string into a downloadable file
    private exportFile(csv: string, fileName: string) {
        const fileType = 'txt/csv;charset=utf-8';
        const e = document.createElement('a');
        e.setAttribute('href', 'data:' + fileType + ',' + encodeURIComponent(csv));
        e.setAttribute('download', fileName);
        e.style.display = 'none';
        document.body.appendChild(e);
        e.click();
        document.body.removeChild(e);
    }*/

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

    // Example: https://www.grapecity.com/wijmo/demos/Grid/ImportExportPrint/Excel/Async/purejs
    /*exportPdf(name: string) {
        let elem = document.createElement('div');
        document.body.appendChild(elem);

        let pdfGrid = new FlexGrid(elem);
        pdfGrid.autoGenerateColumns = false;
        pdfGrid.autoRowHeights = true;

        this.gridColumns.forEach(col => {
        let newCol = new Column();
        pdfGrid.columns.push(newCol);

        newCol.name = col.fieldName;
        newCol.header = col.label;
        newCol.align = col.align;
        newCol.width = col.width;
        newCol.wordWrap = true;
        });

        let dataRows = this.flexGrid.rows.filter(row => this.isDataRow(row));

        for (let i = 0; i < dataRows.length; i++) {
        let row = new Row();
        pdfGrid.rows.push(row);

        for (let j = 0; j < this.gridColumns.length; j++) {
            let column = this.gridColumns[j];
            let value = this.viewState.getFormattedGridText(dataRows[i], column);
            pdfGrid.cells.setCellData(i, j, value);
        }
        }

        dataRows = this.flexGrid.columnFooters.rows;

        for (let i = 0; i < dataRows.length; i++) {
        let row = new Row();
        pdfGrid.columnFooters.rows.push(row);

        for (let j = 0; j < this.gridColumns.length; j++) {
            let column = this.gridColumns[j];
            let value = this.getFormattedGridFooterText(dataRows[i], column);
            pdfGrid.columnFooters.setCellData(i, j, value);
        }
        }

        // Hm, this exports to PDF grid w/ empty cells, possibly the converter can't get cell values. Plus the grid may be very wide
        // To export values, create a new grid and copy values there
        gridPdf.FlexGridPdfConverter.export(pdfGrid, `${name}.pdf`, {
        exportMode: gridPdf.ExportMode.All,
        scaleMode: gridPdf.ScaleMode.SinglePage,
        documentOptions: {
            pageSettings: {
                layout: pdf.PdfPageOrientation.Portrait
            },
            header: {
                declarative: {
                    text: '\t&[Page]\\&[Pages]'
                }
            },
            footer: {
                declarative: {
                    text: '\t&[Page]\\&[Pages]'
                }
            }
        },
        styles: {
            cellStyle: {
                backgroundColor: '#ffffff',
                borderColor: '#c6c6c6'
            },
            headerCellStyle: {
                backgroundColor: '#eaeaea'
            },
            footerCellStyle: {
                backgroundColor: '#eaeaea'
            }
        },
        customCellContent: true
        });

        document.body.removeChild(elem);
    }*/
}

export interface IPrintExportFunctors {
    itemExcludedFunc: (dataItem: any) => boolean, 
    beforePrintFunc: (dataItem: any) => void,
    afterPrintFunc: (dataItem: any) => void
}