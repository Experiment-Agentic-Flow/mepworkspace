import { StateService } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { map } from 'rxjs/operators';

export class UnitConversionService {
  isMetric: boolean;
  static readonly metricScaleUnit = 'MetricScale';

  constructor(private translocoService: TranslocoService, 
    private translocoLocaleService: TranslocoLocaleService,
    private readonly stateService: StateService) {
   
    this.stateService.userSettings$.pipe(
      map(([userSettings]) => {
        this.isMetric = userSettings['measurementUnit'] === UnitConversionService.metricScaleUnit;
      })
    );
  }

  public convertToMetric(value: any, transformFactor: number, precision: number): string | number {
    let convertedValue = this.isMetric ? Number(value) : Number(value) * transformFactor;
    return Number.isNaN(convertedValue) ? value : this.translocoLocaleService.localizeNumber(convertedValue, 'decimal',
        this.translocoLocaleService.getLocale(), { maximumFractionDigits: precision, minimumFractionDigits: precision });
  };
};
