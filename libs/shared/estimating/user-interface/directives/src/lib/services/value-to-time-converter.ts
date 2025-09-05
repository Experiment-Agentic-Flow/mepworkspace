import { inject, Injectable } from '@angular/core';
import { ValueToTimeDetail } from '../models/value-to-time-detail';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class ValueToTimeConverter {
  private readonly translocoService = inject(TranslocoService);

  private translationHour = this.translocoService.translate('sharedEstimatingUserInterfaceDirectives.hour');
  private translationMin = this.translocoService.translate('sharedEstimatingUserInterfaceDirectives.min');
  private translationPer = this.translocoService.translate('sharedEstimatingUserInterfaceDirectives.per');
  private convertedCachedValues: Map<string, string> = new Map();

  formatValueToHoursAndMinutes(value: number, unit: number): string {
    // Create a cache key from input parameters and check if the converted time string is already cached
    const cacheKey = `${value.toString()}_${unit.toString()}`;
    if (this.convertedCachedValues.has(cacheKey)) {
      return this.convertedCachedValues.get(cacheKey)!;
    }

    let valueAsTime: string;
    if (unit > 1) {
      const perUnitString = this.formatValueWithTimeUnits(value, unit);
      const perOneLaborValue = value / unit;
      const perOneUnitString = this.formatValueWithTimeUnits(perOneLaborValue, 1);

      valueAsTime = `${perUnitString}\n${perOneUnitString}`;
    }
    else {
      valueAsTime = this.formatValueWithTimeUnits(value, unit);
    }

    this.convertedCachedValues.set(cacheKey, valueAsTime);
    return valueAsTime;
  }

  private formatValueWithTimeUnits(value: number, unit: number): string {
    const valueAsTime = this.calculateValueAsTime(value);

    const timeParts = [];
    if (valueAsTime.hours > 0) timeParts.push(`${valueAsTime.hours} ${this.translationHour}`);
    if (valueAsTime.minutes > 0) timeParts.push(`${valueAsTime.minutes} ${this.translationMin}`);

    const timeDisplay = timeParts.length > 0 ? ` (${timeParts.join(' ')})` : '';
    return `${valueAsTime.value}${timeDisplay} ${this.translationPer} ${unit}`;
  }

  private calculateValueAsTime(value: number): ValueToTimeDetail {
    value = Number(value) || 0;
    const labor = value.toFixed(3);

    const valueParts = labor.split('.');
    const hours = parseInt(valueParts[0], 10);
    const decimalPart = `.${valueParts[1]}`;
    const minutes = (parseFloat(decimalPart) * 60).toFixed(2);

    return {
      value: labor,
      hours: hours,
      minutes: parseFloat(minutes)
    } as ValueToTimeDetail;
  }
}
