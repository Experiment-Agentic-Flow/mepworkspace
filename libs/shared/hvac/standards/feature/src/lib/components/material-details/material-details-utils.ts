import { TranslocoLocaleService } from "@ngneat/transloco-locale";

export class MaterialDetailsUtils {
    static readonly metricScaleUnit = 'MetricScale';
    static readonly transformKgToLbFactor = 0.204816;

    public static convertMetricToImperialWeight(translocoLocaleService: TranslocoLocaleService, value: any, isMetric: boolean): string | number {
        let convertedValue = isMetric ? Number(value) : Number(value) * MaterialDetailsUtils.transformKgToLbFactor;
         return Number.isNaN(convertedValue) ? value : translocoLocaleService.localizeNumber(convertedValue, 'decimal',
            translocoLocaleService.getLocale(), { maximumFractionDigits: 5, minimumFractionDigits: 5 });
    };

   
}