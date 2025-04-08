import { inject, Injectable } from '@angular/core';
import { LaborTimeDetail } from './models/labor-time-detail';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class LaborDecimalConversion {
  private readonly translocoService = inject(TranslocoService);

  private translationHour = this.translocoService.translate('utilitiesLabor.hour');
  private translationMin = this.translocoService.translate('utilitiesLabor.min');
  private translationPer = this.translocoService.translate('utilitiesLabor.per');
  private tooltipCache: Map<string, string> = new Map();

  getLaborCustomToolTip(laborValue: number, laborUnit: number): string {
    // Create a cache key from input parameters and check if the tooltip is already cached
    const cacheKey = `${laborValue.toString()}_${laborUnit.toString()}`;
    if (this.tooltipCache.has(cacheKey)) {
      return this.tooltipCache.get(cacheKey)!;
    }

    let tooltip: string;
    if (laborUnit > 1) {
      const perUnitString = this.getDecimalLaborAsTimeString(laborValue, laborUnit);
      const perOneLaborValue = laborValue / laborUnit;
      const perOneUnitString = this.getDecimalLaborAsTimeString(perOneLaborValue, 1);

      tooltip = `${perUnitString}\n${perOneUnitString}`;
    }
    else {
      tooltip = this.getDecimalLaborAsTimeString(laborValue, laborUnit);
    }

    this.tooltipCache.set(cacheKey, tooltip);
    return tooltip;
  }

  private getDecimalLaborAsTimeString(laborValue: number, laborUnit: number): string {
    const laborByHour = this.calculateDecimalLaborAsTime(laborValue);

    const timeParts = [];
    if (laborByHour.h > 0) timeParts.push(`${laborByHour.h} ${this.translationHour}`);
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
