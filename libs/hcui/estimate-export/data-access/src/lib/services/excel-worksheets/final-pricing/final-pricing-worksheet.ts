import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Row, Workbook, Worksheet } from 'exceljs';
import { RowTemplate } from '../../../models/row-template.model';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { TranslocoService } from '@ngneat/transloco';
import { FinalPricingSheetTemplate } from '../../../models/estimate-export-sheet.model';
import { MaterialSection} from './sections/material-section';
import { LabourSection} from './sections/labour-section';
import { EstimateDetailsAndTotalsSection} from './sections/estimate-details-and-totals-section';
import { FinalMarkupSection} from './sections/final-markup-section';
import { EquipmentSection} from './sections/equipment-section';
import { ExpensesSection} from './sections/expenses-section';
import { SubContractorsSection} from './sections/sub-contractors-section';
import { Injectable } from '@angular/core';

@Injectable()
export class FinalPricingWorksheet {

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
  ) { }
  
  export(workbook: Workbook, closeoutState: CloseoutState, estimate: Estimate): Worksheet {
    const worksheet: Worksheet = workbook.getWorksheet('Final Pricing');
    
    //get estimate and final pricing information for estimate export
    const finalPricingData = this.getFinalPricingData(closeoutState, estimate);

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
          //if data cell is a removable one for the estimate region, add it to the delete array
          if (dataCell.removableRowForRegion != null && dataCell.removableRowForRegion.includes(estimate.region)) {
            rowsToDelete.push(rowNumber);
          } else {
            if (headerCell.name == "subContractors")
              insert[headerCell.name] = rowNumber;

            //B column is the column that contains the values
            const valueCell = worksheet.getCell('B' + rowNumber);
            headerCell.value = dataCell.translatedHeader;
            valueCell.value = dataCell.cellValue;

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
            headerCell.removeName(headerCell.name);
          }
        }
        row.commit();
      }
    });

    //delete the rows which are not visible for a specific region
    rowsToDelete.forEach((rowNumber, index) => {
      worksheet.spliceRows(rowNumber - index, 1);
    });

    let hasSubs = false;
    if (insert["subContractors"]) {
      //insert optional rows
      let row = insert["subContractors"] + 1;
      if (closeoutState.sub?.groups) {
        closeoutState.sub.groups.forEach((group) => {
          let subcon = group.subContractors.find(group => group.using);
          
          if (subcon) {
            hasSubs = true;
            const value = this.translocoLocaleService.localizeNumber(
              subcon.lumpSum,
              'decimal',
              undefined,
              { minimumFractionDigits: 2 }
            );
            worksheet.spliceRows(row++, 0, [group.name, value]);
          }
        });
      }

      if (!hasSubs) {
        row = insert["subContractors"];
        worksheet.spliceRows(row, 4);
      }
    }

    //set columns width
    const extraWidth = 20;
    worksheet.getColumn('A').width = columnHeaderWidth * 2;
    worksheet.getColumn('B').width = columnValueWidth;
    worksheet.getRow('1').height = 41;
   
    worksheet.name = this.translocoService.translate('estimateExport.finalPricing.finalPricingSheet');
    return worksheet;
  }

  getFinalPricingData(closeoutState: CloseoutState, estimate: Estimate): FinalPricingSheetTemplate {

    const estimateDetailsAndTotalsData = new EstimateDetailsAndTotalsSection(this.translocoService,this.translocoLocaleService).getData(closeoutState, estimate);
    const finalMarkupData = new FinalMarkupSection(this.translocoService,this.translocoLocaleService).getData(closeoutState, estimate);
    const materialData = new MaterialSection(this.translocoService,this.translocoLocaleService).getData(closeoutState, estimate);
    const labourData = new LabourSection(this.translocoService,this.translocoLocaleService).getData(closeoutState, estimate);
    const equipmentData = new EquipmentSection(this.translocoService,this.translocoLocaleService).getData(closeoutState, estimate);
    const expensesData = new ExpensesSection(this.translocoService,this.translocoLocaleService).getData(closeoutState, estimate);
    const subContractorsData = new SubContractorsSection(this.translocoService,this.translocoLocaleService).getData(closeoutState, estimate);
    
    return {...estimateDetailsAndTotalsData,...finalMarkupData, ...materialData, ...labourData,...equipmentData,...expensesData,...subContractorsData};
  }
}
