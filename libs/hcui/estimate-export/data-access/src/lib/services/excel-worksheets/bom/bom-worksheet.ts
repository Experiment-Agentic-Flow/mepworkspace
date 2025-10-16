import { CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Workbook, Worksheet } from 'exceljs';
import { TranslocoService } from '@jsverse/transloco';
import { BomSheetTemplate } from '../../../models/estimate-export-sheet.model';
import { Bom } from '../../../models/bom.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';
import { CellFormat } from '../../../models/cell-format.enum';

@Injectable()
export class BomWorksheet {
  constructor(private translocoService: TranslocoService) {}

  export(workbook: Workbook, bomList: Bom[], closeoutState: CloseoutState, estimate: Estimate): Worksheet {
    const worksheet: Worksheet = workbook.getWorksheet('BOM');

    //get BOM information for estimate export
    const bomData = this.getBomData(bomList, closeoutState, estimate);

    this.setupColumn(worksheet, 'A', bomData.catalogNumber, bomData.catalogNumber.values);
    this.setupColumn(worksheet, 'B', bomData.itemDescription, bomData.itemDescription.values);
    this.setupColumn(worksheet, 'C', bomData.size, bomData.size.values);
    this.setupColumn(worksheet, 'D', bomData.installType, bomData.installType.values);
    this.setupColumn(worksheet, 'E', bomData.material, bomData.material.values);
    this.setupColumn(worksheet, 'F', bomData.color, bomData.color.values);
    this.setupColumn(worksheet, 'G', bomData.finish, bomData.finish.values);

    worksheet.mergeCells('H1:I1');
    const quantityHeaderCell = worksheet.getCell('H1');
    this.initializeHeaderCell(quantityHeaderCell, bomData.quantity)
    this.setupBandedColumn(worksheet, 'H', 2, bomData.quantityCount, bomData.quantityCount.values);
    this.setupBandedColumn(worksheet, 'I', 2, bomData.quantityLength, bomData.quantityLength.values);

    this.setupColumn(worksheet, 'J', bomData.totalPrice, bomData.totalPrice.values);
    this.setupColumn(worksheet, 'K', bomData.totalLabor, bomData.totalFactoredLabor.values);

    worksheet.name = this.translocoService.translate('estimateExport.bom.bomSheet');
    return worksheet;
  }

  getBomData(bomList: Bom[], closeoutState: CloseoutState, estimate: Estimate) {
    let globalLaborFactor =
      closeoutState.breakdown.globalFactors.length > 0 && closeoutState.breakdown.globalFactors[0].globalFactor
        ? closeoutState.breakdown.globalFactors[0].globalFactor
        : 1;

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
      installType: {
        values: bomList.map((bomElement) => bomElement.installType),
        translatedHeader: this.translocoService.translate('estimateExport.bom.installType'),
      },
      material: {
        values: bomList.map((bomElement) => bomElement.material),
        translatedHeader: this.translocoService.translate('estimateExport.bom.material'),
      },
      color: {
        values: bomList.map((bomElement) => bomElement.color),
        translatedHeader: this.translocoService.translate('estimateExport.bom.color'),
      },
      finish: {
        values: bomList.map((bomElement) => bomElement.finish),
        translatedHeader: this.translocoService.translate('estimateExport.bom.finish'),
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
        cellFormat: CellFormat.TwoDecimals,
        translatedHeader: this.translocoService.translate('estimateExport.bom.quantity'),
      },
      quantityCount: {
        values: bomList.map((bomElement) => bomElement.quantityCount),
        cellFormat: CellFormat.TwoDecimals,
        translatedHeader: this.translocoService.translate('estimateExport.bom.quantityCount'),
      },
      quantityLength: {
        values: bomList.map((bomElement) => bomElement.quantityLength),
        cellFormat: CellFormat.TwoDecimals,
        translatedHeader: this.translocoService.translate('estimateExport.bom.quantityLength'),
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
      },
    };
    return data;
  }

  private populateColumn(worksheet, columnLetter, values, headerData) {
    for (let i = 0; i < values.length; i++) {
      var cell = worksheet.getCell(`${columnLetter}${i + 3}`);
      cell.value = values[i] === 0 ? null : values[i];
      if (headerData.cellFormat) {
        cell.style = { ...cell.style, numFmt: headerData.cellFormat };
      }
    }
  }

  private initializeHeaderCell(headerCell: any, headerData: any) {
    headerCell.value = headerData.translatedHeader;

    // Replacing style property over applying to specfic properties as exceljs is leaking styling information
    // For example setting headerCell.alignment will also randomly change some cell alignments. This appears to be some bug in exceljs implementation.
    headerCell.style = {
      ...headerCell.style,
      font: { ...headerCell.font, bold: true },
      alignment: { horizontal: 'center', vertical: 'middle' },
    };
  }

  private calculateMaxColumnWidth(values, headerData) {
    let maxWidth = headerData.translatedHeader.length;
    values.forEach((entry) => {
      maxWidth = typeof entry === 'string' && entry.length > maxWidth ? entry.length : maxWidth;
    });
    return maxWidth;
  }

  private setupColumn(worksheet: Worksheet, columnLetter: string, headerData: any, values: any[], additionalWidth: number = 5) {
    // Merge header cells for rows 1-2
    worksheet.mergeCells(`${columnLetter}1:${columnLetter}2`);

    // Set header value and formatting
    const headerCell = worksheet.getCell(`${columnLetter}1`);
    this.initializeHeaderCell(headerCell, headerData);

    this.populateColumn(worksheet, columnLetter, values, headerData);

    // Set column width
    var maxWidth = this.calculateMaxColumnWidth(values, headerData);
    worksheet.getColumn(columnLetter).width = maxWidth + additionalWidth;
  }

  private setupBandedColumn(
    worksheet: Worksheet,
    columnLetter: string,
    columnNumber: number,
    headerData: any,
    values: any[],
    additionalWidth: number = 5
  ) {
    const headerCell = worksheet.getCell(`${columnLetter}${columnNumber}`);
    this.initializeHeaderCell(headerCell, headerData);

    this.populateColumn(worksheet, columnLetter, values, headerData);

    var maxWidth = this.calculateMaxColumnWidth(values, headerData);
    worksheet.getColumn(columnLetter).width = maxWidth + additionalWidth;
  }
}
