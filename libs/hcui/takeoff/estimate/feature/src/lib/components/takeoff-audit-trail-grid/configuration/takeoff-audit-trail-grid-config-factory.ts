import { Injectable, Signal } from '@angular/core';
import { CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { OriginTranslated } from '@hcworkspace/takeoff/estimate/model';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { take } from 'rxjs/operators';
import { TakeoffAuditTrailGridNaElectricalConfig } from './takeoff-audit-trail-grid-na-electrical.config';
import { TakeoffAuditTrailGridNaMechanicalConfig } from './takeoff-audit-trail-grid-na-mechanical.config';
import { TakeoffAuditTrailGridUkConfig } from './takeoff-audit-trail-grid-uk.config';
import { FeatureFlags } from '../../../../../../takeoff-flags';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable()
export class TakeoffAuditTrailGridConfigFactory {
  isModelBased: boolean;
  isAutomaticFittingsEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_AutomaticFittings
  );

  constructor(
    private gridConfigNAMechancial: TakeoffAuditTrailGridNaMechanicalConfig,
    private gridConfigNAElectrical: TakeoffAuditTrailGridNaElectricalConfig,
    private gridConfigUK: TakeoffAuditTrailGridUkConfig,
    private translocoService: TranslocoService,
    private featureFlagsApi: FeatureFlagsApi,
    private estiamtesApi: EstimatesApi
  ) {
    this.estiamtesApi.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.isModelBased = selectedEstimate.isModelBased;
    });
  }

  getGridOptions = (viewType: ContentViewType): MEPGridOptions => {
    switch (viewType) {
      case ContentViewType.NAMechanical:
        return this.gridConfigNAMechancial.options;
      case ContentViewType.NAElectrical:
        return this.gridConfigNAElectrical.options;
      case ContentViewType.UK:
        return this.gridConfigUK.options;
    }
  };

  getSourceFilterValues = (viewType: ContentViewType): CatalogTranslated[] => {
    switch (viewType) {
      case ContentViewType.NAMechanical:
        return this.gridConfigNAMechancial.getSourceFilterValues();
      case ContentViewType.NAElectrical:
        return this.gridConfigNAElectrical.getSourceFilterValues();
      case ContentViewType.UK:
        return this.gridConfigUK.getSourceFilterValues();
    }
  };

  getOriginValues = (): OriginTranslated[] => {
    const originValues: OriginTranslated[] = [
      {
        key: Origin.Manual,
        translation: this.translocoService.translate(`origin.${Origin.Manual}`),
      },
    ];
    if (this.isModelBased) {
      originValues.push({
        key: Origin.Model3D,
        translation: this.translocoService.translate('origin.Model3D'),
      });
    }
    if (this.isAutomaticFittingsEnabled()) {
      originValues.push({
        key: Origin.Automatic,
        translation: this.translocoService.translate(`origin.${Origin.Automatic}`),
      });
    }
    return this.sortOriginItems(originValues);
  };

  private sortOriginItems(items: OriginTranslated[]): OriginTranslated[] {
    return items.sort((a, b) => (a.translation.toLowerCase() < b.translation.toLowerCase() ? -1 : 1));
  }
}
