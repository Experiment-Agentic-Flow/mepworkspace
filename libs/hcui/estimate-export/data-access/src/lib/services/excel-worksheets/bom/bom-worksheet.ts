import { CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Workbook, Worksheet } from 'exceljs';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { TranslocoService } from '@ngneat/transloco';
import { BomSheetTemplate } from '../../../models/estimate-export-sheet.model';
import { Bom } from '../../../models/bom.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';
import { CellFormat } from '../../../models/cell-format.enum';

@Injectable()
export class BomWorksheet {
  constructor(private translocoService: TranslocoService, private translocoLocaleService: TranslocoLocaleService) {}

  export(workbook: Workbook, bomList: Bom[], closeoutState: CloseoutState, estimate: Estimate): Worksheet {
    const worksheet: Worksheet = workbook.getWorksheet('BOM');

    //get BOM information for estimate export
    const bomData = this.getBomData(bomList, closeoutState, estimate);

    const columnsToDelete = [];
    let columnWidth = 10;
    const additionalWidth = 5;
    
    const itemDescriptionValues = [bomData.itemDescription.translatedHeader, ...bomData.itemDescription.values];
    worksheet.getColumn('A').values = itemDescriptionValues;
    itemDescriptionValues.forEach((entry) => {
      columnWidth = typeof entry === 'string' && entry.length > columnWidth ? entry.length : columnWidth;
    });
    worksheet.getColumn('A').width = columnWidth + additionalWidth;

    const sizeValues = [bomData.size.translatedHeader, ...bomData.size.values];
    worksheet.getColumn('B').values = sizeValues;
    worksheet.getColumn('B').width = bomData.size.translatedHeader.length + additionalWidth;

    const quantityValues = [bomData.quantity.translatedHeader, ...bomData.quantity.values];
    worksheet.getColumn('C').values = quantityValues;
    worksheet.getColumn('C').width = bomData.quantity.translatedHeader.length + additionalWidth;
    worksheet.getColumn('C').eachCell((cell) => {
      cell.style = { ...cell.style, numFmt: bomData.quantity.cellFormat };
    });
    const totalPriceValues = [bomData.totalPrice.translatedHeader, ...bomData.totalPrice.values];
    const totalPriceColumnIndex = 'D';
    worksheet.getColumn(totalPriceColumnIndex).values = totalPriceValues;
    worksheet.getColumn(totalPriceColumnIndex).width = bomData.totalPrice.translatedHeader.length + additionalWidth;
    worksheet.getColumn(totalPriceColumnIndex).eachCell((cell) => {
      cell.style = { ...cell.style, numFmt: bomData.totalPrice.cellFormat };
    });
    const totalLaborValues = [bomData.totalLabor.translatedHeader, ...bomData.totalFactoredLabor.values];
    const totalLaborColumnIndex = 'E';
    worksheet.getColumn(totalLaborColumnIndex).values = totalLaborValues;
    worksheet.getColumn(totalLaborColumnIndex).width = bomData.totalLabor.translatedHeader.length + additionalWidth;
    worksheet.getColumn(totalLaborColumnIndex).eachCell((cell) => {
      cell.style = { ...cell.style, numFmt: bomData.totalLabor.cellFormat };
    });
    columnsToDelete.forEach((columnNumber, index) => {
      worksheet.spliceColumns(columnNumber - index, 1);
    });

    worksheet.name = this.translocoService.translate('estimateExport.bom.bomSheet');
    return worksheet;
  }

  getBomData(bomList: Bom[], closeoutState: CloseoutState, estimate: Estimate) {
    let globalLaborFactor = closeoutState.breakdown.globalFactors.length > 0 && 
                            closeoutState.breakdown.globalFactors[0].globalFactor ? 
                            closeoutState.breakdown.globalFactors[0].globalFactor : 1;

    const data: BomSheetTemplate = {
      itemType: {
        values: bomList.map((bomElement) => bomElement.itemType),
        translatedHeader: this.translocoService.translate('estimateExport.bom.itemType'),
      },
      catalogNumber: {
        values: bomList.map((bomElement) => bomElement.catalogNumber),
        translatedHeader: this.translocoService.translate('estimateExport.bom.catalogNumber'),
      },
      itemDescription: {
        values: bomList.map((bomElement) => bomElement.itemDescription),
        translatedHeader: this.translocoService.translate('estimateExport.bom.itemDescription'),
      },
      size: {
        values: bomList.map((bomElement) => bomElement.size),
        translatedHeader: this.translocoService.translate('estimateExport.bom.size'),
      },
      manufacturer: {
        values: bomList.map((bomElement) => bomElement.manufacturer),
        translatedHeader: this.translocoService.translate('estimateExport.bom.manufacturer'),
      },
      vendor: {
        values: bomList.map((bomElement) => bomElement.supplier),
        translatedHeader: this.translocoService.translate('estimateExport.bom.vendor'),
      },
      quantity: {
        values: bomList.map((bomElement) => bomElement.quantity),
        cellFormat: CellFormat.TwoDecimals,
        translatedHeader: this.translocoService.translate('estimateExport.bom.quantity'),
      },
      price: {
        values: bomList.map((bomElement) => bomElement.price),
        cellFormat: CellFormat.TwoDecimals,
        translatedHeader:
          this.translocoService.translate('estimateExport.bom.price') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')})`,
      },
      discountMultiplier: {
        values: bomList.map((bomElement) => bomElement.discountMultiplier),
        cellFormat: CellFormat.ThreeDecimals,
        translatedHeader: this.translocoService.translate('estimateExport.bom.discountMultiplier'),
      },
      netPrice: {
        values: bomList.map((bomElement) => bomElement.netPrice),
        cellFormat: CellFormat.TwoDecimals,
        translatedHeader:
          this.translocoService.translate('estimateExport.bom.netPrice') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')})`,
      },
      priceUnit: {
        values: bomList.map((bomElement) => bomElement.priceQuantity),
        translatedHeader: this.translocoService.translate('estimateExport.bom.priceUnit'),
      },
      laborUnit: {
        values: bomList.map((bomElement) => bomElement.laborQuantity),
        translatedHeader: this.translocoService.translate('estimateExport.bom.laborUnit'),
      },
      labor: {
        values: bomList.map((bomElement) => bomElement.labor),
        cellFormat: CellFormat.ThreeDecimals,
        translatedHeader:
          this.translocoService.translate('estimateExport.bom.labor') +
          ` (${this.translocoService.translate('estimateExport.bom.hrs')})`,
      },
      totalPrice: {
        values: bomList.map((bomElement) => bomElement.totalPrice),
        cellFormat: CellFormat.TwoDecimals,
        translatedHeader:
          this.translocoService.translate('estimateExport.bom.totalPrice') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')})`,
      },
      totalLabor: {
        values: bomList.map((bomElement) => bomElement.totalLabor),
        cellFormat: CellFormat.ThreeDecimals,
        translatedHeader:
          this.translocoService.translate('estimateExport.bom.totalLabor') +
          ` (${this.translocoService.translate('estimateExport.bom.hrs')})`,
      },
      totalFactoredLabor: {
        values: bomList.map((bomElement) => bomElement.totalLabor * globalLaborFactor),
        cellFormat: CellFormat.ThreeDecimals,
        translatedHeader:
          this.translocoService.translate('estimateExport.bom.totalLabor') +
          ` (${this.translocoService.translate('estimateExport.bom.hrs')})`,
      }
    };
    return data;
  }
}
