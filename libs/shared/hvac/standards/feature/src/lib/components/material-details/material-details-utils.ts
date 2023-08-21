import { TranslocoLocaleService } from "@ngneat/transloco-locale";

export class MaterialDetailsUtils {
    static readonly metricScaleUnit = 'MetricScale';
    static readonly transformKgToLbWeightFactor = 0.2048161436196288;
    static readonly transformKgToLbCurrencyFactor = 0.45359237;


    public static convertMetricToImperial(translocoLocaleService: TranslocoLocaleService, value: any, transformFactor:number, isMetric: boolean): string | number {
        let convertedValue = isMetric ? Number(value) : Number(value) * transformFactor;
         return Number.isNaN(convertedValue) ? value : translocoLocaleService.localizeNumber(convertedValue, 'decimal',
            translocoLocaleService.getLocale(), { maximumFractionDigits: 5, minimumFractionDigits: 5 });
    };   
}