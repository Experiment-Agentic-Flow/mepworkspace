import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Workbook, Worksheet, Row } from 'exceljs';
import { getCurrencySymbol } from '@angular/common';
import { from, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { RowTemplate } from '../models/row-template.model';
import { saveAs } from 'file-saver';
import { BomSheetTemplate, DrawingsSheetTemplate, FinalPricingSheetTemplate } from './../models/estimate-export-sheet.model';
import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Drawing } from '@hcworkspace/hcui/drawings/data-access';
import { PricedItem } from '@hcworkspace/hcui/summary/data-access';
import { PricedItemViewModel } from '@hcworkspace/hcui/summary/feature';

type fileSaverType = { saveAs: Function };

@Injectable()
export class EstimateExportService {
  constructor(
    private httpClient: HttpClient,
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService
  ) {}

  fileSaver: fileSaverType = { saveAs };
  selectedDrawings: any[];

  getExcelTemplate(): Observable<Blob> {
    return this.httpClient.get('/assets/excel_templates/EstimateExportTemplate.xlsx', { responseType: 'blob' });
  }

  exportEstimate(
    resource: Blob,
    closeoutState: CloseoutState,
    estimate: Estimate,
    allDrawings: Drawing[],
    pricedItems: PricedItem[]
  ): Observable<ArrayBuffer> {
    const workbook: Workbook = new Workbook();
    const arrayBuffer = new Response(resource).arrayBuffer();
    return from(
      arrayBuffer
        .then((data) => workbook.xlsx.load(data))
        .then(() => {
          const finalPricingWorksheet: Worksheet = workbook.getWorksheet('Final Pricing');
          this.exportFinalPricing(finalPricingWorksheet, closeoutState, estimate);
          finalPricingWorksheet.name = this.translocoService.translate('estimateExport.finalPricing.finalPricingSheet');
          const drawingsWorksheet: Worksheet = workbook.getWorksheet('Drawings');
          this.exportDrawings(drawingsWorksheet, allDrawings);
          drawingsWorksheet.name = this.translocoService.translate('estimateExport.drawings.drawingsSheet');
          const bomWorksheet: Worksheet = workbook.getWorksheet('BOM');
          this.exportBom(bomWorksheet, pricedItems);
          bomWorksheet.name = this.translocoService.translate('estimateExport.bom.bomSheet');

          return workbook.xlsx.writeBuffer();
        })
    );
  }

  exportFinalPricing(worksheet: Worksheet, closeoutState: CloseoutState, estimate: Estimate) {
    //get estimate and final pricing information for estimate export
    const finalPricingData = this.getFinalPricingData(closeoutState, estimate);

    const rowsToDelete = [];
    let columnHeaderWidth = 10;
    let columnValueWidth = 10;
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
            //B column is the column that contains the values
            const valueCell = worksheet.getCell('B' + rowNumber);
            headerCell.value = dataCell.translatedHeader;
            valueCell.value = dataCell.cellValue;

            //calculate the width for each column
            columnHeaderWidth =
              dataCell.translatedHeader.length > columnHeaderWidth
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

    //set columns width
    worksheet.getColumn('A').width = columnHeaderWidth;
    worksheet.getColumn('B').width = columnValueWidth;
    worksheet.getRow('1').height = 41;
  }

  exportDrawings(worksheet: Worksheet, drawingList: Drawing[]) {
    const drawingsData = this.getDrawingData(drawingList);

    let nameColumnWidth = 10;
    let dateColumnWidth = 10;

    const drawingNameValues = [drawingsData.drawingName.translatedHeader, ...drawingsData.drawingName.values];
    worksheet.getColumn('A').values = drawingNameValues;

    const uploadedDateValues = [drawingsData.uploadedDate.translatedHeader, ...drawingsData.uploadedDate.values];
    worksheet.getColumn('B').values = uploadedDateValues;

    drawingNameValues.forEach((drawing) => {
      nameColumnWidth =
        typeof drawing === 'string' && drawing.length > nameColumnWidth ? drawing.length : nameColumnWidth;
    });

    uploadedDateValues.forEach((drawing) => {
      dateColumnWidth =
        typeof drawing === 'string' && drawing.length > dateColumnWidth ? drawing.length : dateColumnWidth;
    });
    worksheet.getColumn('A').width = nameColumnWidth;
    worksheet.getColumn('B').width = dateColumnWidth;
  }


  exportBom(worksheet: Worksheet, pricedItems: PricedItem[]) {
    const bomData = this.getBomData(this.itemRollUp(pricedItems));

    let itemTypeColumnWidth = 10;
    let catalogNumberColumnWidth = 10;
    let itemDescriptionColumnWidth = 10;
    let sizeColumnWidth = 10;
    let manufacturerColumnWidth = 10;
    let vendorColumnWidth = 10;

    const quantityColumnWidth = bomData.quantity.translatedHeader.length;
    const priceColumnWidth = bomData.price.translatedHeader.length;
    const discountMultiplierColumnWidth = bomData.discountMultiplier.translatedHeader.length;
    const netPriceColumnWidth = bomData.netPrice.translatedHeader.length;

    let priceLaborUnitColumnWidth = 10;

    const laborColumnWidth = bomData.labor.translatedHeader.length;
    const totalPriceColumnWidth = bomData.totalPrice.translatedHeader.length;
    const totalLaborColumnWidth = bomData.totalLabor.translatedHeader.length;

    const itemTypeValues = [bomData.itemType.translatedHeader, ...bomData.itemType.values];
    worksheet.getColumn('A').values = itemTypeValues;

    const catalogNumberValues = [bomData.catalogNumber.translatedHeader, ...bomData.catalogNumber.values];
    worksheet.getColumn('B').values = catalogNumberValues;

    const itemDescriptionValues = [bomData.itemDescription.translatedHeader, ...bomData.itemDescription.values];
    worksheet.getColumn('C').values = itemDescriptionValues;

    const sizeValues = [bomData.size.translatedHeader, ...bomData.size.values];
    worksheet.getColumn('D').values = sizeValues;

    const manufacturerValues = [bomData.manufacturer.translatedHeader, ...bomData.manufacturer.values];
    worksheet.getColumn('E').values = manufacturerValues;

    const vendorValues = [bomData.vendor.translatedHeader, ...bomData.vendor.values];
    worksheet.getColumn('F').values = vendorValues;

    const quantityValues = [bomData.quantity.translatedHeader, ...bomData.quantity.values];
    worksheet.getColumn('G').values = quantityValues;

    const priceValues = [bomData.price.translatedHeader, ...bomData.price.values];
    worksheet.getColumn('H').values = priceValues;

    const discountMultiplierValues = [bomData.discountMultiplier.translatedHeader, ...bomData.discountMultiplier.values];
    worksheet.getColumn('I').values = discountMultiplierValues;

    const netPriceValues = [bomData.netPrice.translatedHeader, ...bomData.netPrice.values];
    worksheet.getColumn('J').values = netPriceValues;

    const priceLaborUnitValues = [bomData.priceLaborUnit.translatedHeader, ...bomData.priceLaborUnit.values];
    worksheet.getColumn('K').values = priceLaborUnitValues;

    const laborValues = [bomData.labor.translatedHeader, ...bomData.labor.values];
    worksheet.getColumn('L').values = laborValues;

    const totalPriceValues = [bomData.totalPrice.translatedHeader, ...bomData.totalPrice.values];
    worksheet.getColumn('M').values = totalPriceValues;

    const totalLaborValues = [bomData.totalLabor.translatedHeader, ...bomData.totalLabor.values];
    worksheet.getColumn('N').values = totalLaborValues;

    itemTypeValues.forEach((entry) => {
      itemTypeColumnWidth =
        typeof entry === 'string' && entry.length > itemTypeColumnWidth ? entry.length : itemTypeColumnWidth;
    });

    catalogNumberValues.forEach((entry) => {
      catalogNumberColumnWidth =
        typeof entry === 'string' && entry.length > catalogNumberColumnWidth ? entry.length : catalogNumberColumnWidth;
    });

    itemDescriptionValues.forEach((entry) => {
      itemDescriptionColumnWidth =
        typeof entry === 'string' && entry.length > itemDescriptionColumnWidth ? entry.length : itemDescriptionColumnWidth;
    });

    sizeValues.forEach((entry) => {
      sizeColumnWidth =
        typeof entry === 'string' && entry.length > sizeColumnWidth ? entry.length : sizeColumnWidth;
    });

    manufacturerValues.forEach((entry) => {
      manufacturerColumnWidth =
        typeof entry === 'string' && entry.length > manufacturerColumnWidth ? entry.length : manufacturerColumnWidth;
    });

    vendorValues.forEach((entry) => {
      vendorColumnWidth =
        typeof entry === 'string' && entry.length > vendorColumnWidth ? entry.length : vendorColumnWidth;
    });

    priceLaborUnitValues.forEach((entry) => {
      priceLaborUnitColumnWidth =
        typeof entry === 'string' && entry.length > priceLaborUnitColumnWidth ? entry.length : priceLaborUnitColumnWidth;
    });

    worksheet.getColumn('A').width = itemTypeColumnWidth;
    worksheet.getColumn('B').width = catalogNumberColumnWidth;
    worksheet.getColumn('C').width = itemDescriptionColumnWidth;
    worksheet.getColumn('D').width = sizeColumnWidth;
    worksheet.getColumn('E').width = manufacturerColumnWidth;
    worksheet.getColumn('F').width = vendorColumnWidth;
    worksheet.getColumn('G').width = quantityColumnWidth;
    worksheet.getColumn('H').width = priceColumnWidth;
    worksheet.getColumn('I').width = discountMultiplierColumnWidth;
    worksheet.getColumn('J').width = netPriceColumnWidth;
    worksheet.getColumn('K').width = priceLaborUnitColumnWidth;
    worksheet.getColumn('L').width = laborColumnWidth;
    worksheet.getColumn('M').width = totalPriceColumnWidth;
    worksheet.getColumn('N').width = totalLaborColumnWidth;
  }

  getFinalPricingData(closeoutState: CloseoutState, estimate: Estimate) {
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;
    const totalLabourHours = closeoutState.labor.totalHours;
    const language = this.translocoService.getActiveLang();
    const data: FinalPricingSheetTemplate = {
      estimateExport: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateExport')
      },
      estimateName: {
        cellValue: estimate.name,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateName')
      },
      estimateNumber: {
        cellValue: estimate.estimateid,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateNumber')
      },
      submitByDate: {
        //first usage of the download button on an estimate retrieves the createdDate as a string, subsequent usage retrieve the createdDate as Date (as it is defined in model)
        cellValue:
          estimate.dueDate === null
            ? null
            : new Date(estimate.dueDate).toLocaleDateString(language),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.submitByDate')
      },
      exportDate: {
        cellValue: new Date().toLocaleDateString(language),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.exportDate')
      },
      contentLanguage: {
        cellValue: estimate.contentLanguage,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.contentLanguage')
      },
      laborUnits: {
        cellValue: estimate.laborUnits,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.laborUnits'),
        removableRowForRegion: ['UK', 'CH']
      },
      measurementUnits: {
        cellValue: estimate.measurementSystem,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.measurementUnits'),
        removableRowForRegion: ['UK', 'CH']
      },
      totalLabourHours: {
        cellValue: totalLabourHours,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.totalLaborHours')
      },
      projectTotal: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.footerProjectTotal, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.projectTotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      finalTotalMarkup: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.finalTotalMarkup')
      },
      footerTax: {
        cellValue: finalPricingState.footerTax,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):'
      },
      footerOverhead: {
        cellValue: finalPricingState.footerOverhead,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):'
      },
      footerMarkup: {
        cellValue: finalPricingState.footerMarkup,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):'
      },
      material: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.material')
      },
      materialPricing_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.materialPricing.subtotal, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      materialPricing_tax: {
        cellValue: finalPricingState.materialPricing.tax,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):',
        removableRowForRegion: ['UK']
      },
      materialPricing_overhead: {
        cellValue: finalPricingState.materialPricing.overhead,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):',
        removableRowForRegion: ['UK']
      },
      materialPricing_markup: {
        cellValue: finalPricingState.materialPricing.markup,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):'
      },
      materialPricing_total: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.materialPricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      labor: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.labor')
      },
      laborPricing_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.laborPricing.subtotal, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      laborPricing_tax: {
        cellValue: finalPricingState.materialPricing.tax,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):',
        removableRowForRegion: ['UK']
      },
      laborPricing_overhead: {
        cellValue: finalPricingState.laborPricing.overhead,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):',
        removableRowForRegion: ['UK']
      },
      laborPricing_markup: {
        cellValue: finalPricingState.laborPricing.markup,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):'
      },
      laborPricing_total: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.laborPricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      equipment: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.equipment')
      },
      equipment_total: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.rentalEquipmentPricing.total,
          'decimal'
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      equipment_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.rentalEquipmentPricing.subtotal,
          'decimal'
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      equipment_adjustment: {
        cellValue: finalPricingState.rentalEquipmentPricing.adjustment,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):'
      },
      expenses: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.expenses')
      },
      expenses_total: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.generalExpensePricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      expenses_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.generalExpensePricing.subtotal,
          'decimal'
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      expenses_adjustment: {
        cellValue: finalPricingState.generalExpensePricing.adjustment,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):'
      },
      subContractors: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.subContractors')
      },
      subContractors_total: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.subContractorsPricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      subContractors_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.subContractorsPricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      subContractors_adjustment: {
        cellValue: finalPricingState.subContractorsPricing.adjustment,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):'
      }
    };
    return data;
  }

  getDrawingData(drawingList: Drawing[]) {
    const names: string[] = [];
    const uploadedDates: string[] = [];
    const language = this.translocoService.getActiveLang();

    drawingList.forEach((drawing) => {
      if (drawing.createdDate != null) {
        names.push(drawing.name);
        uploadedDates.push(new Date(drawing.createdDate).toLocaleDateString(language));
      }
    });
    const data: DrawingsSheetTemplate = {
      drawingName: {
        values: names,
        translatedHeader: this.translocoService.translate('estimateExport.drawings.drawing')
      },
      uploadedDate: {
        values: uploadedDates,
        translatedHeader: this.translocoService.translate('estimateExport.drawings.uploaded')
      },
    };
    return data;
  }

  getBomData(pricedItemList: PricedItemViewModel[]) {
    const itemTypeList: string[] = [];
    const catalogueNumberList: string[] = [];
    const itemDescriptionList: string[] = [];
    const sizeList: string[] = [];
    const manufacturerList: string[] = [];
    const vendorList: string[] = [];
    const quantityList: number[] = [];
    const priceList: number[] = [];
    const discountMultiplierList: number[] = [];
    const netPriceList: number[] = [];
    const priceLaborUnitList: string[] = [];
    const laborList: number[] = [];
    const totalPriceList: number[] = [];
    const totalLaborList: number[] = [];
    const language = this.translocoService.getActiveLang();

    pricedItemList.forEach((pricedItem : PricedItemViewModel) => {
      itemTypeList.push(pricedItem.itemType);
      catalogueNumberList.push(pricedItem.catalogueNumber);
      itemDescriptionList.push(pricedItem.itemDescription);
      sizeList.push(pricedItem.size);
      manufacturerList.push(pricedItem.manufacturer);
      vendorList.push(pricedItem.vendor);
      quantityList.push(pricedItem.quantity);
      priceList.push(pricedItem.price);
      discountMultiplierList.push(pricedItem.discountMultiplier);
      netPriceList.push(pricedItem.netPrice);
      priceLaborUnitList.push(pricedItem.pricePerUnit);
      laborList.push(pricedItem.laborHours);
      totalPriceList.push(this.calculateTotalPrice(pricedItem.quantity, pricedItem.netPrice, pricedItem.pricePerUnit));
      totalLaborList.push(this.calculateTotalLaborHours(pricedItem.laborHours, pricedItem.laborFactor, pricedItem.quantity, pricedItem.pricePerUnit));
    });
    const data: BomSheetTemplate = {
      itemType: {
        values: itemTypeList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.itemType')
      },
      catalogNumber: {
        values: catalogueNumberList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.catalogNumber')
      },
      itemDescription: {
        values: itemDescriptionList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.itemDescription')
      },
      size: {
        values: sizeList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.size')
      },
      manufacturer: {
        values: manufacturerList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.manufacturer')
      },
      vendor: {
        values: vendorList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.vendor')
      },
      quantity: {
        values: quantityList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.quantity')
      },
      price: {
        values: priceList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.price')
      },
      discountMultiplier: {
        values: discountMultiplierList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.discountMultiplier')
      },
      netPrice: {
        values: netPriceList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.netPrice')
      },
      priceLaborUnit: {
        values: priceLaborUnitList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.priceLaborUnit')
      },
      labor: {
        values: laborList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.labor')
      },
      totalPrice: {
        values: totalPriceList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.totalPrice')
      },
      totalLabor: {
        values: totalLaborList,
        translatedHeader: this.translocoService.translate('estimateExport.bom.totalLabor')
      },
    };
    return data;
  }
  round(number: number, decimals: number) {
    return Number(Math.round(<any>(number + 'e' + decimals)) + 'e-' + decimals);
  }
  calculateTotalPrice(quantity, netPrice, pricePerUnit) {
    let total = quantity * netPrice;
    const converted = Number(pricePerUnit);
    if (!Number.isNaN(converted) && converted > 0) {
      total /= converted;
    }
    return this.round(total, 2);
  }


  calculateTotalLaborHours(laborHours, laborFactor, quantity, pricePerUnit) {
    let total = laborHours * laborFactor * quantity;
    const converted = Number(pricePerUnit);
    if (!Number.isNaN(converted) && converted > 0) {
      total /= converted;
    }
    return total;
  }

  private itemRollUp = (items: PricedItem[]) => {
    const keys = ['fittingId', 'size'];
    const modelMap: { [key: string]: PricedItemViewModel; } = {};
    items.forEach((item) => {
      const mapKey = keys.reduce((key, rollUpKey) => key += item[rollUpKey], '');
      modelMap[mapKey] = modelMap[mapKey] || new PricedItemViewModel();
      modelMap[mapKey].addItem(item);
    });
    return Object.values(modelMap);
  }


  downloadEstimateReport(data: ArrayBuffer, type: string) {
    const blob = new Blob([data], { type: type });
    const fileName = this.translocoService.translate('estimateExport.finalPricing.estimateExport');
    this.fileSaver.saveAs(blob, fileName);
  }
}
