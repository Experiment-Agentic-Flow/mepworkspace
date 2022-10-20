import { Injectable } from '@angular/core';
import { CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { OriginTranslated } from '@hcworkspace/hcui/estimate-takeoff/model';
import { Origin } from '@hcworkspace/hcui/estimate-takeoff/model';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import { TakeoffAuditTrailGridNaElectricalConfig } from './takeoff-audit-trail-grid-na-electrical.config';
import { TakeoffAuditTrailGridNaMechanicalConfig } from './takeoff-audit-trail-grid-na-mechanical.config';
import { TakeoffAuditTrailGridSwissConfig } from './takeoff-audit-trail-grid-swiss.config';
import { TakeoffAuditTrailGridUkConfig } from './takeoff-audit-trail-grid-uk.config';

@Injectable()
export class TakeoffAuditTrailGridConfigFactory {
  isModelBased: boolean;
  isAutomaticFittingsEnabled: boolean;

  constructor(
    private gridConfigNAMechancial: TakeoffAuditTrailGridNaMechanicalConfig,
    private gridConfigNAElectrical: TakeoffAuditTrailGridNaElectricalConfig,
    private gridConfigUK: TakeoffAuditTrailGridUkConfig,
    private gridConfigSwiss: TakeoffAuditTrailGridSwissConfig,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.stateService.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.isModelBased = selectedEstimate.isModelBased;
    });
    this.stateService.isAutomaticFittingsEnabled$.pipe(take(1)).subscribe((isAutomaticFittingsEnabled) => {
      this.isAutomaticFittingsEnabled = isAutomaticFittingsEnabled;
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
      case ContentViewType.Swiss:
        return this.gridConfigSwiss.options;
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
      case ContentViewType.Swiss:
        return this.gridConfigSwiss.getSourceFilterValues();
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
    if (this.isAutomaticFittingsEnabled) {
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
