import { PrintDocument, escapeHtml } from '@grapecity/wijmo';
import { FlexGrid, HeadersVisibility, GridPanel, Column, CellType } from '@grapecity/wijmo.grid';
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

// Helper to print and export grid
export class SpreadsheetHelper {
    constructor(private spreadsheet: SpreadsheetComponent) {}

    // Printing
    // Example: https://www.grapecity.com/wijmo/demos/Core/PrintDocument/angular
    showGridlines: boolean = false;

    print(name: string, functors: IPrintExportFunctors = undefined) {
        const options = { title: name }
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

    // For others to call esp. when grid is embedded elsewhere
    printDoc(doc: PrintDocument, functors: IPrintExportFunctors = undefined) {
        const tbl = this.renderTable(this.spreadsheet?.flexGrid, functors);
        doc.append(tbl);
        // Or just use the grid
        //doc.append(this.flexGrid.hostElement.innerHTML);
    }

        // tslint:disable: no-bitwise
    // custom grid rendering function: renders grid as a table
    private renderTable(flex: FlexGrid, functors: IPrintExportFunctors = undefined) {
        // start table
        let tbl = '<table>';

        // headers always visible
        tbl += '<thead>';
        if (flex) {
            for (let r = 0; r < flex.columnHeaders.rows.length; r++) {
                tbl += this.renderRow(flex.columnHeaders, r);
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

            rows = flex.columnFooters.rows;
            for (let r = 0; r < rows.length; r++) {
                tbl += this.renderRow(flex.columnFooters, r);
            }
        }

        tbl += '</tbody>';

        // done
        tbl += '</table>';
        return tbl;
    }

    private renderRow(panel: GridPanel, r: number) {
        const cellBorder = 'border: 1px solid #EEEEEE';
        let tr = '',
            // tslint:disable-next-line: prefer-const
            row = panel.rows[r];

        // Rows always visible
        //if (row.renderSize > 0) 
        {
            tr += '<tr>';

            panel.columns.forEach((col: Column, c: number) => {
                if (col.renderSize > 0 && c < this.spreadsheet.gridColumns.length) {
                    // get cell style, content
                    const ci = this.spreadsheet.gridColumns[c];
                    const style = `width:${col.renderSize}px; text-align:${ci.align}; padding-right: 6px`;
                    let content = panel.getCellData(r, c, true);

                    if (!row.isContentHtml && !col.isContentHtml) {
                        content = escapeHtml(content);
                    }

                    // add cell to row
                    if (panel.cellType === CellType.ColumnHeader) {
                        tr += `<th style="${style}; ${cellBorder}">${content}</th>`;
                    } else {
                        const value = panel.cellType === CellType.Cell?
                            this.spreadsheet.viewState.getFormattedGridText(row, ci):
                            this.spreadsheet.getFormattedGridFooterText(row, ci);
                        
                        if (this.showGridlines) {
                            tr += `<td style="${style}; ${cellBorder}">${value? value : content}</td>`;
                        } else {
                            tr += `<td style="${style}}">${value? value : content}</td>`;
                        }
                    }
                }
            });
            tr += '</tr>';
        }
        return tr;
    }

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

        rows = flex.columnFooters.rows;
        for (let r = 0; r < rows.length; r++) {
            this.exportExcelRow(flex.columnFooters, r, sheet);
        }
    }

    private exportExcelRow(panel: GridPanel, r: number, sheet: wjcXlsx.WorkSheet) {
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

                    // get cell content
                    const ci = this.spreadsheet.gridColumns[c];
                    let content = panel.getCellData(r, c, true);

                    if (!row.isContentHtml && !col.isContentHtml) {
                        content = escapeHtml(content);
                    }

                    // add cell to row
                    // tslint:disable-next-line: triple-equals
                    if (panel.cellType == CellType.ColumnHeader) {
                        bookCell.value = content;
                    } else {
                        // tslint:disable-next-line: triple-equals
                        const value = panel.cellType == CellType.Cell?
                            this.spreadsheet.viewState.getFormattedGridText(row, ci):
                            this.spreadsheet.getFormattedGridFooterText(row, ci);

                        if (value)
                            bookCell.value = value;
                        else
                            bookCell.value = content;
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