import { TranslocoLocaleService } from "@ngneat/transloco-locale";

export class MaterialDetailsUtils {
    static readonly metricScaleUnit = 'MetricScale';

    // used to transform the weight from kg per square meter to pounds per feet 
    // this factor was caculated based on formula kgPerSqMeterToLbPerSqFoot = kgToLb / m2ft * m2ft with following values 
    // 1 kg = 2.2046226218 lbs from  https://www.unitconverters.net/weight-and-mass/kg-to-lbs.htm
    // 1 meter = 3.280839895 ft from https://www.rapidtables.com/convert/length/meter-to-feet.html?x=1
    static readonly kgPerSqMeterToLbPerSqFootFactor = 0.2048161436196288;
    
    // used to transform value for flat sheet price from current currency ("$" or "£") per Kg to the current currency per lb 
    static readonly currencyPerKgToCurrencyPerLbFactor = 0.45359237;


    public static convertMetricToImperial(translocoLocaleService: TranslocoLocaleService, value: any, transformFactor:number, isMetric: boolean): string | number {
        let convertedValue = isMetric ? Number(value) : Number(value) * transformFactor;
         return Number.isNaN(convertedValue) ? value : translocoLocaleService.localizeNumber(convertedValue, 'decimal',
            translocoLocaleService.getLocale(), { maximumFractionDigits: 5, minimumFractionDigits: 5 });
    };   
}