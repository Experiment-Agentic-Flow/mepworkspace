import { CloseoutState, FinalPricingPayloadModel, RateType } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { TranslocoService } from '@ngneat/transloco';
import { FinalPricingSheetTemplate } from '../../../../models/estimate-export-sheet.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';

@Injectable()
export class EquipmentSection {
  constructor(private translocoService: TranslocoService, private translocoLocaleService: TranslocoLocaleService) {}

  formatEquipmentHeader(description: string, quantityText: string, quantityUnit: string): string {
    const params = { description: description, quantity: quantityText, quantityUnit: quantityUnit  }; 
    return this.translocoService.translate('estimateExport.finalPricing.rentalEquipmentHeader', params);               
  }
  
  getData(closeoutState: CloseoutState, estimate: Estimate) {
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;

    const childRows = [];
    closeoutState.equipment?.equipmentList?.forEach((rentalEquipment) => {
      if (rentalEquipment.adjustedTotal > 0) {
        const quantity = rentalEquipment.quantity * rentalEquipment.rentalLength;
        const quantityText = this.translocoLocaleService.localizeNumber(quantity, 'decimal');
        const quantityUnit = this.getRentalRateType(rentalEquipment.rateType);
           
        const childRow = {
          cellValue: this.translocoLocaleService.localizeNumber(rentalEquipment.adjustedTotal, 'decimal', undefined, {
            minimumFractionDigits: 2,
          }),
          translatedHeader: this.formatEquipmentHeader(rentalEquipment.equipment, quantityText, quantityUnit)  
        };
        childRows.push(childRow);
      }
    });

    const deleteThisRow = childRows.length == 0;

    const data: FinalPricingSheetTemplate = {
      equipment: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.equipment'),
        childRows: childRows,
        deleteRow: deleteThisRow,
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
        deleteRow: deleteThisRow,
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
        deleteRow: deleteThisRow,
      },
      equipment_adjustment: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.rentalEquipmentPricing.adjustment,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):',
        deleteRow: deleteThisRow,
      },
    } as FinalPricingSheetTemplate;
    return data;
  }

  getRentalRateType(rateType: RateType) {
    switch (rateType) {
      case RateType.Hourly:
        return this.translocoService.translate('estimateExport.finalPricing.rateTypeList.hours');
      case RateType.Daily:
        return this.translocoService.translate('estimateExport.finalPricing.rateTypeList.days');
      case RateType.Weekly:
        return this.translocoService.translate('estimateExport.finalPricing.rateTypeList.weeks');
      case RateType.Monthly:
        return this.translocoService.translate('estimateExport.finalPricing.rateTypeList.months');
    }
  }
}
