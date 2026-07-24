//TODO remove dependency from closeout data access library and  make a shared model
import { CloseoutQuoteResponse, CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Row, Workbook, Worksheet } from 'exceljs';
import { RowTemplate } from '../../../models/row-template.model';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { TranslocoService } from '@jsverse/transloco';
import { FinalPricingSheetTemplate } from '../../../models/estimate-export-sheet.model';
import { MaterialSection } from './sections/material-section';
import { LabourSection } from './sections/labour-section';
import { EstimateDetailsAndTotalsSection } from './sections/estimate-details-and-totals-section';
import { FinalMarkupSection } from './sections/final-markup-section';
import { EquipmentSection } from './sections/equipment-section';
import { ExpensesSection } from './sections/expenses-section';
import { SubContractorsSection } from './sections/sub-contractors-section';
import { QuotesSection } from './sections/quotes-section';
import { Injectable } from '@angular/core';

@Injectable()
export class FinalPricingWorksheet {
  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService
  ) {}

  export(
    workbook: Workbook,
    closeoutState: CloseoutState,
    estimate: Estimate,
    quotes: CloseoutQuoteResponse[]
  ): Worksheet {
    const worksheet: Worksheet = workbook.getWorksheet('Final Pricing');

    //get estimate and final pricing information for estimate export
    const finalPricingData = this.getFinalPricingData(closeoutState, estimate, quotes);

    const rowsToDelete = [];
    let columnHeaderWidth = 10;
    let columnValueWidth = 10;
    const insert = {};
    worksheet.eachRow((row: Row, rowNumber: number) => {
      //A column is the column that contains the headers
      const headerCell = worksheet.getCell('A' + rowNumber);

      if (headerCell.name != null) {
        const dataCell: RowTemplate = finalPricingData[headerCell.name];

        if (dataCell != null) {
          if (dataCell.deleteRow) {
            rowsToDelete.push(rowNumber);
          }
          //if data cell is a removable one for the estimate region, add it to the delete array
          else if (dataCell.removableRowForRegion != null && dataCell.removableRowForRegion.includes(estimate.region)) {
            rowsToDelete.push(rowNumber);
          } else {
            let removeName = true;
            if (dataCell.childRows?.length > 0) {
              insert[headerCell.name] = dataCell;
              removeName = false;
            }

            //B column is the column that contains the values
            const valueCell = worksheet.getCell('B' + rowNumber);
            headerCell.value = dataCell.translatedHeader;
            valueCell.value = dataCell.cellValue;
            if (dataCell.cellFormat) {
              valueCell.style = { ...valueCell.style, numFmt: dataCell.cellFormat };
            }

            //calculate the width for each column
            columnHeaderWidth =
              typeof dataCell.translatedHeader === 'string' && dataCell.translatedHeader.length > columnHeaderWidth
                ? dataCell.translatedHeader.length
                : columnHeaderWidth;
            columnValueWidth =
              typeof dataCell.cellValue === 'string' && dataCell.cellValue.length > columnValueWidth
                ? dataCell.cellValue.length
                : columnValueWidth;

            //remove the header cell name which was used as a property key for value mapping
            if (removeName) {
              headerCell.removeName(headerCell.name);
            }
          }
        }
        row.commit();
      }
    });

    let extra = 0;
    rowsToDelete.forEach((rowNumber, index) => {
      worksheet.spliceRows(rowNumber - index - extra, 1);

      //delete the blank row after the last row of a deleted section
      let nextRowNumberToDelete = index < rowsToDelete.length - 1 ? rowsToDelete[index + 1] : 0;
      let isFirstRowOfSection = !nextRowNumberToDelete || nextRowNumberToDelete > rowNumber + 1;
      if (isFirstRowOfSection && !worksheet.getCell('A' + rowNumber).value) {
        worksheet.spliceRows(rowNumber - index - extra, 1); // delete the same row one more time to delete the blank row
        ++extra;
      }
    });

    Object.keys(insert).forEach((key) => {
      let rowNum = this.getRowNumberByHeaderName(worksheet, key);
      //Remove named ranged from cell
      const headerCell = worksheet.getCell('A' + rowNum);
      if (rowNum > 0) {
        insert[key].childRows.forEach((childRow) => {
          rowNum = rowNum + 1;
          worksheet.spliceRows(rowNum, 0, [childRow.translatedHeader, childRow.cellValue]);
          const valueCell = worksheet.getCell('B' + rowNum);
          valueCell.alignment = { horizontal: 'right' };
          if (childRow.cellFormat) {
            valueCell.style = { ...valueCell.style, numFmt: childRow.cellFormat };
          }
        });
      }
      headerCell.removeName(headerCell.name);
    });

    //set columns width
    worksheet.getColumn('A').width = columnHeaderWidth;
    worksheet.getColumn('B').width = columnValueWidth;
    worksheet.getRow('1').height = 41;

    worksheet.name = this.translocoService.translate('estimateExport.finalPricing.finalPricingSheet');

    return worksheet;
  }

  getFinalPricingData(
    closeoutState: CloseoutState,
    estimate: Estimate,
    quotes: CloseoutQuoteResponse[]
  ): FinalPricingSheetTemplate {
    const estimateDetailsAndTotalsData = new EstimateDetailsAndTotalsSection(
      this.translocoService,
      this.translocoLocaleService
    ).getData(closeoutState, estimate);
    const finalMarkupData = new FinalMarkupSection(this.translocoService, this.translocoLocaleService).getData(
      closeoutState,
      estimate
    );
    const materialData = new MaterialSection(this.translocoService, this.translocoLocaleService).getData(
      closeoutState,
      estimate
    );
    const labourData = new LabourSection(this.translocoService, this.translocoLocaleService).getData(
      closeoutState,
      estimate
    );
    const equipmentData = new EquipmentSection(this.translocoService, this.translocoLocaleService).getData(
      closeoutState,
      estimate
    );
    const expensesData = new ExpensesSection(this.translocoService, this.translocoLocaleService).getData(
      closeoutState,
      estimate
    );
    const subContractorsData = new SubContractorsSection(this.translocoService, this.translocoLocaleService).getData(
      closeoutState,
      estimate
    );
    const quotesData = new QuotesSection(this.translocoService, this.translocoLocaleService).getData(
      closeoutState,
      estimate,
      quotes
    );
    return {
      ...estimateDetailsAndTotalsData,
      ...finalMarkupData,
      ...materialData,
      ...labourData,
      ...equipmentData,
      ...expensesData,
      ...subContractorsData,
      ...quotesData,
    };
  }

  private getRowNumberByHeaderName(worksheet, headerName) {
    let rowNumberToReturn = 0;
    worksheet.eachRow((row: Row, rowNumber: number) => {
      const headerCell = worksheet.getCell('A' + rowNumber);
      if (headerCell.name === headerName) {
        rowNumberToReturn = rowNumber;
      }
    });
    return rowNumberToReturn;
  }
}
