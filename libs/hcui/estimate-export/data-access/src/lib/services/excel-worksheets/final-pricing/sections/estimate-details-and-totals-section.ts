import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { TranslocoService } from '@jsverse/transloco';
import { FinalPricingSheetTemplate } from '../../../../models/estimate-export-sheet.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';
import { CellFormat } from '../../../../models/cell-format.enum';

@Injectable()
export class EstimateDetailsAndTotalsSection {

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
  ) { }
  
  getData(closeoutState: CloseoutState, estimate: Estimate) {   
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;
    const projectSubTotal = 
      finalPricingState.materialPricing.total +
      finalPricingState.laborPricing.total +
      finalPricingState.rentalEquipmentPricing.total +
      finalPricingState.generalExpensePricing.total +
      finalPricingState.subContractorsPricing.total;
    const totalDirectLaborHours =
      closeoutState.labor.directLaborTotalHours + 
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
      companyName: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.companyName'),
      },
      companyContact: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.companyContact'),
      },
      clientCompany: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.clientCompany'),
      },
      clientCompanyContact: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.clientCompanyContact'),
      },
      workDescription: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.workDescription'),
      },
      contentLanguage: {
        cellValue: estimate.contentLanguage,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.contentLanguage'),
      },
      laborUnits: {
        cellValue: estimate.laborUnits,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.laborUnits'),
        removableRowForRegion: ['UK'],
      },
      measurementUnits: {
        cellValue: estimate.measurementSystem,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.measurementUnits'),
        removableRowForRegion: ['UK'],
      },
      globalFinalMarkupsAndTotal: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.globalFinalMarkupsAndTotal'),
      },
      projectSubTotal: {
        cellValue: projectSubTotal,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.projectSubTotal') +
        ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
        cellFormat: CellFormat.TwoDecimalsWithComma,
      },
      totalLabourHours: {
        cellValue: totalDirectLaborHours,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.totalDirectLabourHours'),
        cellFormat: CellFormat.ThreeDecimalsWithComma,
      },
      projectTotal: {
        cellValue: finalPricingState.footerProjectTotal,
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.projectTotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
          cellFormat: CellFormat.TwoDecimalsWithComma,
      },
    } as FinalPricingSheetTemplate;
    return data;
  }
}
