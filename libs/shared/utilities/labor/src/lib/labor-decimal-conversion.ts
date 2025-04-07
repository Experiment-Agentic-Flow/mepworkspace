import { inject, Injectable } from '@angular/core';
import { LaborTimeDetail } from './models/labor-time-detail';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root'
})
export class LaborDecimalConversion {
  //private readonly translocoService = inject(TranslocoService);

  private translationMin;
  private translationPer;

  constructor(private translocoService: TranslocoService) {
    this.translationMin = this.translocoService.translate('utilitiesLabor.min');
    this.translationPer = this.translocoService.translate('utilitiesLabor.per');
  }

  getLaborCustomToolTip(laborValue: number, laborUnit: number): string {
    if (laborUnit > 1) {
      const perUnitString = this.getDecimalLaborAsTimeString(laborValue, laborUnit);
      const perOneLaborValue = laborValue / laborUnit;
      const perOneUnitString = this.getDecimalLaborAsTimeString(perOneLaborValue, 1);
      return `${perUnitString}\n${perOneUnitString}`;
    }

    return this.getDecimalLaborAsTimeString(laborValue, laborUnit);
  }

  private getDecimalLaborAsTimeString(laborValue: number, laborUnit: number): string {
    const laborByHour = this.calculateDecimalLaborAsTime(laborValue);

    const timeParts = [];
    if (laborByHour.h > 0) timeParts.push(`${laborByHour.h} ${this.translocoService.translate('utilitiesLabor.hour')}`);
    if (laborByHour.min > 0) timeParts.push(`${laborByHour.min} ${this.translationMin}`);

    const timeDisplay = timeParts.length > 0 ? ` (${timeParts.join(' ')})` : '';
    return `${laborByHour.decimalValue}${timeDisplay} ${this.translationPer} ${laborUnit}`;
  }

  private calculateDecimalLaborAsTime(laborDecimalValue: number): LaborTimeDetail {
    laborDecimalValue = Number(laborDecimalValue) || 0;
    const labor = laborDecimalValue.toFixed(3);

    const labourParts = labor.split('.');
    const hours = parseInt(labourParts[0], 10);
    const decimalPart = labourParts.length > 1 ? `.${labourParts[1]}` : '.0';
    const minutes = (parseFloat(decimalPart) * 60).toFixed(2);

    return {
      decimalValue: labor,
      h: hours,
      min: parseFloat(minutes)
    } as LaborTimeDetail;
  }
}
