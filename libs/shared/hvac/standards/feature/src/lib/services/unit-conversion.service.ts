import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';

export enum MeasurementType {
  Length,
  MassPerArea,
  UnitlessPerMass,
}

@Injectable({
  providedIn: 'root',
})
export class UnitConversionService {
  public isMetric = true;

  // used to transform the weight from kg per square meter to pounds per feet
  // this factor was caculated based on formula kgPerSqMeterToLbPerSqFoot = kgToLb / m2ft * m2ft with following values
  // 1 kg = 2.2046226218 lbs from  https://www.unitconverters.net/weight-and-mass/kg-to-lbs.htm
  // 1 meter = 3.280839895 ft from https://www.unitconverters.net/length/meters-to-feet.htm
  public static readonly kgPerSqMeterToLbPerSqFootFactor = 0.2048161436196288;

  // used to transform value for flat sheet price from value per Kg to the value per lb
  public static readonly lbToKgFactor = 0.45359237;
  public static readonly kgtoLbFactor = 1 / UnitConversionService.lbToKgFactor;
  private static readonly inchToMeter = 0.0254;
  private static readonly meterToInch = 1 / UnitConversionService.inchToMeter;
  private static readonly meterToMilimeter = 1000;
  private static readonly milimiterToMeter = 0.001;
  private static readonly milimiterToInch = UnitConversionService.milimiterToMeter * UnitConversionService.meterToInch;

  public static readonly maxMetricWeightValue = 999999.99999; // kg/sqm2
  public static readonly maxMetricFlatSheetPriceValue = 999999.9999; //unitless/kg
  public static readonly maxImperialWeightValue = Number(
    (UnitConversionService.maxMetricWeightValue * UnitConversionService.kgPerSqMeterToLbPerSqFootFactor).toFixed(5)
  ); // lb/sqft
  public static readonly maxImperialFlatSheetPriceValue = Number(
    (UnitConversionService.maxMetricFlatSheetPriceValue * UnitConversionService.lbToKgFactor).toFixed(4)
  ); // unitless/lb
  public static readonly maxMetricDimensionLongSideValue = 9982; // mm
  public static readonly maxImperialDimensionLongSideValue =
    UnitConversionService.maxMetricDimensionLongSideValue * UnitConversionService.milimiterToInch; // inch
  public static readonly minMetricDimensionLongSideValue = 25; // mm
  public static readonly minImperialDimensionLongSideValue =
    UnitConversionService.minMetricDimensionLongSideValue * UnitConversionService.milimiterToInch; // inch

  private static readonly metricScaleUnit = 'MetricScale';

  constructor(
    private readonly translocoLocaleService: TranslocoLocaleService,
    private readonly stateService: StateService
  ) {
    this.stateService.userSettings$.subscribe((userSettings) => {
      this.isMetric = userSettings['measurementUnit'] === UnitConversionService.metricScaleUnit;
    });
  }

  // This assumes the value is in the metric system in the default unit
  // The default units are:
  // Length - meter
  // MassPerArea - kg/sqm
  // UnitlessPerMass - 1/kg
  public convertToDisplay(value: number, measurementType: MeasurementType): number {
    let convertedValue = 0;

    switch (measurementType) {
      case MeasurementType.Length: {
        // We support showing it only in milimeters or inches
        convertedValue = Math.round(
          this.isMetric
            ? Number(value) * UnitConversionService.meterToMilimeter
            : Number(value) * UnitConversionService.meterToInch
        );
        break;
      }
      case MeasurementType.MassPerArea: {
        // We support showing it only in kg/sqm or lb/sqft
        convertedValue = this.isMetric
          ? Number(value)
          : Number(value) * UnitConversionService.kgPerSqMeterToLbPerSqFootFactor;
        break;
      }
      case MeasurementType.UnitlessPerMass: {
        // We support showing it only in 1/kg or 1/lb
        convertedValue = this.isMetric ? Number(value) : Number(value) * UnitConversionService.lbToKgFactor;
        break;
      }
    }

    return convertedValue;
  }

  public convertToLocaleNumberFormat(value: any, measurementType: MeasurementType): string | number {
    let precision = 0;

    switch (measurementType) {
      case MeasurementType.Length: {
        precision = 0;
        break;
      }
      case MeasurementType.MassPerArea: {
        precision = 5;
        break;
      }
      case MeasurementType.UnitlessPerMass: {
        precision = 4;
        break;
      }
    }

    return Number.isNaN(value)
      ? value
      : this.translocoLocaleService.localizeNumber(value, 'decimal', this.translocoLocaleService.getLocale(), {
          maximumFractionDigits: precision,
          minimumFractionDigits: precision,
        });
  }

  public convertToSave(value: number, measurementType: MeasurementType): number {
    let convertedValue = 0;
    let precision = 0;

    switch (measurementType) {
      case MeasurementType.Length: {
        convertedValue = this.isMetric
          ? value * UnitConversionService.milimiterToMeter
          : value * UnitConversionService.inchToMeter;
        precision = 6;
        break;
      }
      case MeasurementType.MassPerArea: {
        convertedValue = this.isMetric
          ? Number(value)
          : (Number(value) * 1) / UnitConversionService.kgPerSqMeterToLbPerSqFootFactor;
        precision = 6;
        break;
      }
      case MeasurementType.UnitlessPerMass: {
        convertedValue = this.isMetric ? Number(value) : Number(value) * UnitConversionService.kgtoLbFactor;
        precision = 5;
        break;
      }
    }
    return Number.isNaN(convertedValue) ? value : Number(convertedValue.toFixed(precision));
  }

  //Convert to a number without locale settings and symbols applied
  public convertToInvariantNumber(value: string) {
    const localized = this.translocoLocaleService.localizeNumber(
      1000,
      'decimal',
      this.translocoLocaleService.getLocale()
    );
    const groupingSeparator = localized[1];
    return +value.replace(groupingSeparator, '');
  }

  public getDisplayMinLongSideDimension(): number {
    return Math.round(
      this.isMetric
        ? UnitConversionService.minMetricDimensionLongSideValue
        : UnitConversionService.minImperialDimensionLongSideValue
    );
  }

  public getDisplayMaxLongSideDimension(): number {
    return Math.round(
      this.isMetric
        ? UnitConversionService.maxMetricDimensionLongSideValue
        : UnitConversionService.maxImperialDimensionLongSideValue
    );
  }
}
