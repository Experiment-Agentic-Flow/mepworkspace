import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { TranslocoService } from '@ngneat/transloco';
import { FinalPricingSheetTemplate } from '../../../../models/estimate-export-sheet.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';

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
        removableRowForRegion: ['UK', 'CH'],
      },
      measurementUnits: {
        cellValue: estimate.measurementSystem,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.measurementUnits'),
        removableRowForRegion: ['UK', 'CH'],
      },
      globalFinalMarkupsAndTotal: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.globalFinalMarkupsAndTotal'),
      },
      projectSubTotal: {
        cellValue: this.translocoLocaleService.localizeNumber(projectSubTotal, 'decimal', undefined, {
          minimumFractionDigits: 2 
        }),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.projectSubTotal') +
        ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      totalLabourHours: {
        cellValue: this.translocoLocaleService.localizeNumber(totalDirectLaborHours, 'decimal', undefined, {
          minimumFractionDigits: 3,
          maximumFractionDigits: 3,
        }),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.totalDirectLabourHours'),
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
    } as FinalPricingSheetTemplate;
    return data;
  }
}
