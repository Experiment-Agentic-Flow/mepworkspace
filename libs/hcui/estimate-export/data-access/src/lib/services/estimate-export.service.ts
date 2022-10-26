import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Workbook, Worksheet, Row } from 'exceljs';
import { getCurrencySymbol } from '@angular/common';
import { from, Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { RowTemplate } from '../models/row-template.model';
import { Bom } from '../models/bom.model';
import { saveAs } from 'file-saver';
import {
  BomSheetTemplate,
  DrawingsSheetTemplate,
  FinalPricingSheetTemplate,
} from './../models/estimate-export-sheet.model';
import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PricedItem } from '@hcworkspace/hcui/summary/data-access';
import { PricedItemViewModel } from '@hcworkspace/hcui/summary/feature';
import { SummaryCalculationsService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { StateService } from '../aplication-services/state.service';

type fileSaverType = { saveAs: Function };

@Injectable()
export class EstimateExportService {
  isSplitPriceLabourUnitEnabled: boolean;

  constructor(
    private httpClient: HttpClient,
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private summaryCalculationsService: SummaryCalculationsService,
    private stateService: StateService
  ) {
    this.stateService.isSplitPriceLabourUnitEnabled$.pipe(take(1)).subscribe((enabled) => {
      this.isSplitPriceLabourUnitEnabled = enabled;
    });
  }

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
    bomList: Bom[]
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
          this.exportBom(bomWorksheet, bomList, estimate);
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

  exportBom(worksheet: Worksheet, bomList: Bom[], estimate: Estimate) {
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

    if (!this.isSplitPriceLabourUnitEnabled) {
      const priceLaborUnitValues = [bomData.priceLaborUnit.translatedHeader, ...bomData.priceLaborUnit.values];
      worksheet.getColumn('L').values = priceLaborUnitValues;
      priceLaborUnitValues.forEach((entry) => {
        columnWidth = bomData.priceLaborUnit.translatedHeader.length;
        columnWidth = typeof entry === 'string' && entry.length > columnWidth ? entry.length : columnWidth;
        worksheet.getColumn('L').width = columnWidth + additionalWidth;
        columnWidth = additionalWidth;
      });
    } else {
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
    }

    const totalPriceValues = [bomData.totalPrice.translatedHeader, ...bomData.totalPrice.values];
    const totalPriceColumnIndex = this.isSplitPriceLabourUnitEnabled ? 'N' : 'M';
    worksheet.getColumn(totalPriceColumnIndex).values = totalPriceValues;
    worksheet.getColumn(totalPriceColumnIndex).width = bomData.totalPrice.translatedHeader.length;

    const totalLaborValues = [bomData.totalLabor.translatedHeader, ...bomData.totalLabor.values];
    const totalLaborColumnIndex = this.isSplitPriceLabourUnitEnabled ? 'O' : 'N';
    worksheet.getColumn(totalLaborColumnIndex).values = totalLaborValues;
    worksheet.getColumn(totalLaborColumnIndex).width = bomData.totalLabor.translatedHeader.length;

    columnsToDelete.forEach((columnNumber, index) => {
      worksheet.spliceColumns(columnNumber - index, 1);
    });
  }

  getFinalPricingData(closeoutState: CloseoutState, estimate: Estimate) {
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;
    const totalLabourHours =
      closeoutState.labor.totalHours +
      closeoutState.breakdown.totalLaborHours -
      closeoutState.breakdown.unfactoredLaborHours;
    const language = this.translocoService.getActiveLang();
    const data: FinalPricingSheetTemplate = {
      estimateExport: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateExport'),
      },
      estimateName: {
        cellValue: estimate.name,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateName'),
      },
      estimateNumber: {
        cellValue: estimate.estimateid,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateNumber'),
      },
      submitByDate: {
        //first usage of the download button on an estimate retrieves the createdDate as a string, subsequent usage retrieve the createdDate as Date (as it is defined in model)
        cellValue: estimate.dueDate === null ? null : new Date(estimate.dueDate).toLocaleDateString(language),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.submitByDate'),
      },
      exportDate: {
        cellValue: new Date().toLocaleDateString(language),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.exportDate'),
      },
      contentLanguage: {
        cellValue: estimate.contentLanguage,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.contentLanguage'),
      },
      laborUnits: {
        cellValue: estimate.laborUnits,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.laborUnits'),
        removableRowForRegion: ['UK', 'CH'],
      },
      measurementUnits: {
        cellValue: estimate.measurementSystem,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.measurementUnits'),
        removableRowForRegion: ['UK', 'CH'],
      },
      totalLabourHours: {
        cellValue: this.translocoLocaleService.localizeNumber(totalLabourHours, 'decimal', undefined, {
          minimumFractionDigits: 3,
          maximumFractionDigits: 3,
        }),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.totalLaborHours'),
      },
      projectTotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.footerProjectTotal,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.projectTotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      finalTotalMarkup: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.finalTotalMarkup'),
      },
      footerTax: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.footerTax, 'percent', undefined, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):',
      },
      footerOverhead: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.footerOverhead, 'percent', undefined, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):',
      },
      footerMarkup: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.footerMarkup, 'percent', undefined, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):',
      },
      material: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.material'),
      },
      materialPricing_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.materialPricing.subtotal,
          'decimal',
          undefined,
          { minimumFractionDigits: 2, maximumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      materialPricing_tax: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.materialPricing.tax,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):',
        removableRowForRegion: ['UK'],
      },
      materialPricing_overhead: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.materialPricing.overhead,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):',
        removableRowForRegion: ['UK'],
      },
      materialPricing_markup: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.materialPricing.markup,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):',
      },
      materialPricing_total: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.materialPricing.total,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      labor: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.labor'),
      },
      laborPricing_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.laborPricing.subtotal,
          'decimal',
          undefined,
          { minimumFractionDigits: 2, maximumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      laborPricing_tax: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.laborPricing.tax,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):',
        removableRowForRegion: ['UK'],
      },
      laborPricing_overhead: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.laborPricing.overhead,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):',
        removableRowForRegion: ['UK'],
      },
      laborPricing_markup: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.laborPricing.markup,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):',
      },
      laborPricing_total: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.laborPricing.total,
          'decimal',
          undefined,
          { minimumFractionDigits: 2, maximumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      equipment: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.equipment'),
      },
      equipment_total: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.rentalEquipmentPricing.total,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      equipment_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.rentalEquipmentPricing.subtotal,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      equipment_adjustment: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.rentalEquipmentPricing.adjustment,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):',
      },
      expenses: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.expenses'),
      },
      expenses_total: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.generalExpensePricing.total,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      expenses_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.generalExpensePricing.subtotal,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      expenses_adjustment: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.generalExpensePricing.adjustment,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):',
      },
      subContractors: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.subContractors'),
      },
      subContractors_total: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.subContractorsPricing.total,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      subContractors_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.subContractorsPricing.subtotal,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      subContractors_adjustment: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.subContractorsPricing.adjustment,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):',
      },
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
        translatedHeader: this.translocoService.translate('estimateExport.drawings.drawing'),
      },
      uploadedDate: {
        values: uploadedDates,
        translatedHeader: this.translocoService.translate('estimateExport.drawings.uploaded'),
      },
    };
    return data;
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
      priceLaborUnit: {
        values: bomList.map((bomElement) => bomElement.pricePerUnit),
        translatedHeader: this.translocoService.translate('estimateExport.bom.priceLaborUnit'),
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

  private itemRollUp = (items: PricedItem[]) => {
    const keys = ['fittingId', 'size'];
    const modelMap: { [key: string]: PricedItemViewModel } = {};
    items.forEach((item) => {
      const mapKey = keys.reduce((key, rollUpKey) => (key += item[rollUpKey]), '');
      modelMap[mapKey] = modelMap[mapKey] || new PricedItemViewModel();
      modelMap[mapKey].addItem(item);
    });
    return Object.values(modelMap);
  };

  getBomListSummaryV1(pricedItems: PricedItem[]): Bom[] {
    const pricedItemList: PricedItemViewModel[] = this.itemRollUp(pricedItems);
    let bomList: Bom[];
    bomList = pricedItemList.map((pricedItem) => {
      const bom: Bom = {
        itemType: pricedItem.itemType,
        catalogNumber: pricedItem.catalogueNumber,
        itemDescription: pricedItem.itemDescription,
        size: pricedItem.size,
        manufacturer: pricedItem.manufacturer,
        supplier: pricedItem.vendor,
        quantity: pricedItem.quantity,
        price: pricedItem.price,
        discountMultiplier: pricedItem.pricePerUnit != 0 ? pricedItem.discountMultiplier : null, //using "!=" because pricePerUnit is a string property
        netPrice: pricedItem.netPrice,
        pricePerUnit: pricedItem.pricePerUnit,
        priceQuantity: parseFloat(pricedItem.pricePerUnit),
        laborQuantity: parseFloat(pricedItem.pricePerUnit),
        labor: pricedItem.laborHours,
        totalPrice: this.summaryCalculationsService.calculateTotalPrice(
          pricedItem.quantity,
          pricedItem.netPrice,
          pricedItem.pricePerUnit
        ),
        totalLabor: this.summaryCalculationsService.calculateTotalLaborHours(
          pricedItem.laborHours,
          pricedItem.laborFactor,
          pricedItem.quantity,
          pricedItem.pricePerUnit
        ),
      };
      return bom;
    });
    return bomList;
  }

  getBomListSummaryV2(estimateLineItems: EstimateLineItem[]): Bom[] {
    let bomList: Bom[];
    bomList = estimateLineItems.map((estimateLineItem) => {
      const bom: Bom = {
        itemType: estimateLineItem.itemType,
        catalogNumber: estimateLineItem.catalogNumber,
        itemDescription: estimateLineItem.itemDescription,
        size: estimateLineItem.sizeString,
        manufacturer: estimateLineItem.manufacturer,
        supplier: estimateLineItem.supplier,
        quantity: estimateLineItem.quantity,
        price: estimateLineItem.unitPrice,
        discountMultiplier: estimateLineItem.unitPrice !== 0 ? estimateLineItem.discountMultiplier : null,
        netPrice: estimateLineItem.netPrice,
        pricePerUnit: estimateLineItem.priceLaborUnitDisplayValue,
        priceQuantity: estimateLineItem.priceQuantity,
        laborQuantity: estimateLineItem.laborQuantity,
        labor: estimateLineItem.labor,
        totalPrice: estimateLineItem.priceTotal,
        totalLabor: estimateLineItem.laborTotal,
      };
      return bom;
    });
    return bomList;
  }

  downloadEstimateReport(data: ArrayBuffer, type: string) {
    const blob = new Blob([data], { type: type });
    const fileName = this.translocoService.translate('estimateExport.finalPricing.estimateExport');
    this.fileSaver.saveAs(blob, fileName);
  }
}
