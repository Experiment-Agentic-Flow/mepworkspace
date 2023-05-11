import { CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Workbook, Worksheet } from 'exceljs';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { TranslocoService } from '@ngneat/transloco';
import { BomSheetTemplate } from '../../../models/estimate-export-sheet.model';
import { Bom } from '../../../models/bom.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';

@Injectable()
export class BomWorksheet {

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
  ) { }
  
  export(workbook: Workbook, bomList: Bom[], estimate: Estimate): Worksheet {
    const worksheet: Worksheet = workbook.getWorksheet('BOM');
       
    //get BOM information for estimate export
    const bomData = this.getBomData(bomList, estimate);

    const columnsToDelete = [];
    let columnWidth = 10;
    const additionalWidth = 5;

    if (bomData.itemType.removableColumnForRegion.includes(estimate.region)) {
      //Using the "itemType" column index in order to add it to the delete array.
      columnsToDelete.push(1);
    } else {
      const itemTypeValues = [bomData.itemType.translatedHeader, ...bomData.itemType.values];
      worksheet.getColumn('A').values = itemTypeValues;
      itemTypeValues.forEach((entry) => {
        columnWidth = bomData.itemType.translatedHeader.length;
        columnWidth = typeof entry === 'string' && entry.length > columnWidth ? entry.length : columnWidth;
        worksheet.getColumn('A').width = columnWidth + additionalWidth;
        columnWidth = additionalWidth;
      });
    }

    const catalogNumberValues = [bomData.catalogNumber.translatedHeader, ...bomData.catalogNumber.values];
    worksheet.getColumn('B').values = catalogNumberValues;
    catalogNumberValues.forEach((entry) => {
      columnWidth = bomData.catalogNumber.translatedHeader.length;
      columnWidth = typeof entry === 'string' && entry.length > columnWidth ? entry.length : columnWidth;
      worksheet.getColumn('B').width = columnWidth + additionalWidth;
      columnWidth = additionalWidth;
    });

    const itemDescriptionValues = [bomData.itemDescription.translatedHeader, ...bomData.itemDescription.values];
    worksheet.getColumn('C').values = itemDescriptionValues;
    itemDescriptionValues.forEach((entry) => {
      columnWidth = bomData.itemDescription.translatedHeader.length;
      columnWidth = typeof entry === 'string' && entry.length > columnWidth ? entry.length : columnWidth;
      worksheet.getColumn('C').width = columnWidth + additionalWidth;
      columnWidth = additionalWidth;
    });

    if (bomData.size.removableColumnForRegion.includes(estimate.region)) {
      //Using the "size" column index in order to add it to the delete array.
      columnsToDelete.push(4);
    } else {
      const sizeValues = [bomData.size.translatedHeader, ...bomData.size.values];
      worksheet.getColumn('D').values = sizeValues;
      sizeValues.forEach((entry) => {
        columnWidth = bomData.size.translatedHeader.length;
        columnWidth = typeof entry === 'string' && entry.length > columnWidth ? entry.length : columnWidth;
        worksheet.getColumn('D').width = columnWidth + additionalWidth;
        columnWidth = additionalWidth;
      });
    }

    const manufacturerValues = [bomData.manufacturer.translatedHeader, ...bomData.manufacturer.values];
    worksheet.getColumn('E').values = manufacturerValues;
    manufacturerValues.forEach((entry) => {
      columnWidth = typeof entry === 'string' && entry.length > columnWidth ? entry.length : columnWidth;
      worksheet.getColumn('E').width = columnWidth + additionalWidth;
      columnWidth = additionalWidth;
    });

    const vendorValues = [bomData.vendor.translatedHeader, ...bomData.vendor.values];
    worksheet.getColumn('F').values = vendorValues;
    vendorValues.forEach((entry) => {
      columnWidth = typeof entry === 'string' && entry.length > columnWidth ? entry.length : columnWidth;
      worksheet.getColumn('F').width = columnWidth + additionalWidth;
      columnWidth = additionalWidth;
    });

    const quantityValues = [bomData.quantity.translatedHeader, ...bomData.quantity.values];
    worksheet.getColumn('G').values = quantityValues;
    worksheet.getColumn('G').width = bomData.quantity.translatedHeader.length;

    const priceValues = [bomData.price.translatedHeader, ...bomData.price.values];
    worksheet.getColumn('H').values = priceValues;
    worksheet.getColumn('H').width = bomData.price.translatedHeader.length;

    const discountMultiplierValues = [
      bomData.discountMultiplier.translatedHeader,
      ...bomData.discountMultiplier.values,
    ];
    worksheet.getColumn('I').values = discountMultiplierValues;
    worksheet.getColumn('I').width = bomData.discountMultiplier.translatedHeader.length;

    const netPriceValues = [bomData.netPrice.translatedHeader, ...bomData.netPrice.values];
    worksheet.getColumn('J').values = netPriceValues;
    worksheet.getColumn('J').width = bomData.netPrice.translatedHeader.length;

    const laborValues = [bomData.labor.translatedHeader, ...bomData.labor.values];
    worksheet.getColumn('K').values = laborValues;
    worksheet.getColumn('K').width = bomData.labor.translatedHeader.length;

      const priceUnitValues = [bomData.priceUnit.translatedHeader, ...bomData.priceUnit.values];
      worksheet.getColumn('L').values = priceUnitValues;
      priceUnitValues.forEach((entry) => {
        columnWidth = bomData.priceUnit.translatedHeader.length;
        columnWidth = typeof entry === 'string' && entry.length > columnWidth ? entry.length : columnWidth;
        worksheet.getColumn('L').width = columnWidth + additionalWidth;
        columnWidth = additionalWidth;
      });

      const laborUnitValues = [bomData.laborUnit.translatedHeader, ...bomData.laborUnit.values];
      worksheet.getColumn('M').values = laborUnitValues;
      laborUnitValues.forEach((entry) => {
        columnWidth = bomData.laborUnit.translatedHeader.length;
        columnWidth = typeof entry === 'string' && entry.length > columnWidth ? entry.length : columnWidth;
        worksheet.getColumn('M').width = columnWidth + additionalWidth;
        columnWidth = additionalWidth;
      });

    const totalPriceValues = [bomData.totalPrice.translatedHeader, ...bomData.totalPrice.values];
    const totalPriceColumnIndex = 'N';
    worksheet.getColumn(totalPriceColumnIndex).values = totalPriceValues;
    worksheet.getColumn(totalPriceColumnIndex).width = bomData.totalPrice.translatedHeader.length;

    const totalLaborValues = [bomData.totalLabor.translatedHeader, ...bomData.totalLabor.values];
    const totalLaborColumnIndex = 'O';
    worksheet.getColumn(totalLaborColumnIndex).values = totalLaborValues;
    worksheet.getColumn(totalLaborColumnIndex).width = bomData.totalLabor.translatedHeader.length;

    columnsToDelete.forEach((columnNumber, index) => {
      worksheet.spliceColumns(columnNumber - index, 1);
    });

    worksheet.name = this.translocoService.translate('estimateExport.bom.bomSheet');
    return worksheet;
  }

  getBomData(bomList: Bom[], estimate: Estimate) {
    const data: BomSheetTemplate = {
      itemType: {
        values: bomList.map((bomElement) => bomElement.itemType),
        translatedHeader: this.translocoService.translate('estimateExport.bom.itemType'),
        removableColumnForRegion: ['CH'],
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
        removableColumnForRegion: ['CH'],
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
        values: bomList.map((bomElement) =>
          this.translocoLocaleService.localizeNumber(bomElement.quantity, 'decimal', undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        ),
        translatedHeader: this.translocoService.translate('estimateExport.bom.quantity'),
      },
      price: {
        values: bomList.map((bomElement) =>
          this.translocoLocaleService.localizeNumber(bomElement.price, 'decimal', undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.bom.price') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')})`,
      },
      discountMultiplier: {
        values: bomList.map((bomElement) =>
          this.translocoLocaleService.localizeNumber(bomElement.discountMultiplier, 'decimal', undefined, {
            minimumFractionDigits: 3,
            maximumFractionDigits: 3,
          })
        ),
        translatedHeader: this.translocoService.translate('estimateExport.bom.discountMultiplier'),
      },
      netPrice: {
        values: bomList.map((bomElement) =>
          this.translocoLocaleService.localizeNumber(bomElement.netPrice, 'decimal', undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        ),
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
        values: bomList.map((bomElement) =>
          this.translocoLocaleService.localizeNumber(bomElement.labor, 'decimal', undefined, {
            minimumFractionDigits: 3,
            maximumFractionDigits: 3,
          })
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.bom.labor') +
          ` (${this.translocoService.translate('estimateExport.bom.hrs')})`,
      },
      totalPrice: {
        values: bomList.map((bomElement) =>
          this.translocoLocaleService.localizeNumber(bomElement.totalPrice, 'decimal', undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.bom.totalPrice') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')})`,
      },
      totalLabor: {
        values: bomList.map((bomElement) =>
          this.translocoLocaleService.localizeNumber(bomElement.totalLabor, 'decimal', undefined, {
            minimumFractionDigits: 3,
            maximumFractionDigits: 3,
          })
        ),

        translatedHeader:
          this.translocoService.translate('estimateExport.bom.totalLabor') +
          ` (${this.translocoService.translate('estimateExport.bom.hrs')})`,
      },
    };
    return data;
  }

}
