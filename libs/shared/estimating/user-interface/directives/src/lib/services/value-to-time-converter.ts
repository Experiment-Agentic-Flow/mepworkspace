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

  formatValueToHoursAndMinutes(value: number, unit: number, useUnit: boolean): string {
    // Create a cache key from input parameters and check if the converted time string is already cached
    const cacheKey = `${value.toString()}_${unit.toString()}_${useUnit.toString()}`;
    if (this.convertedCachedValues.has(cacheKey)) {
      return this.convertedCachedValues.get(cacheKey)!;
    }

    let valueAsTime: string;
    if (unit > 1) {
      const perUnitString = this.formatValueWithTimeUnits(value, unit, useUnit);
      const perOneLaborValue = value / unit;
      const perOneUnitString = this.formatValueWithTimeUnits(perOneLaborValue, 1, useUnit);

      valueAsTime = `${perUnitString}\n${perOneUnitString}`;
    } else {
      valueAsTime = this.formatValueWithTimeUnits(value, unit, useUnit);
    }

    this.convertedCachedValues.set(cacheKey, valueAsTime);
    return valueAsTime;
  }

  private formatValueWithTimeUnits(value: number, unit: number, useUnit: boolean): string {
    const { hours, minutes, value: timeValue } = this.calculateValueAsTime(value);

    const timeParts = this.buildTimeParts(hours, minutes);
    const timeDisplay = timeParts.length > 0 ? ` (${timeParts.join(' ')})` : '';

    return useUnit ? `${timeValue}${timeDisplay} ${this.translationPer} ${unit}` : `${timeValue}${timeDisplay}`;
  }

  private buildTimeParts(hours: number, minutes: number): string[] {
    const parts: string[] = [];
    if (hours > 0) {
      parts.push(`${hours} ${this.translationHour}`);
    }
    if (minutes > 0) {
      parts.push(`${minutes} ${this.translationMin}`);
    }
    return parts;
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
      minutes: parseFloat(minutes),
    } as ValueToTimeDetail;
  }
}
