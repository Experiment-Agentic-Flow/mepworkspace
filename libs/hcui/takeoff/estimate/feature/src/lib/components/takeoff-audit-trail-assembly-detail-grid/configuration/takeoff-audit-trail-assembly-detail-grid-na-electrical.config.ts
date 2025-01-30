import { Injectable, OnDestroy } from '@angular/core';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Subject } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../../application-services/state.service';
import { takeUntil } from 'rxjs/operators';
import { TakeoffAuditTrailAssemblyDetailGridColumnDefinition } from './takeoff-audit-trail-assembly-detail-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/

@Injectable()
export class TakeoffAuditTrailAssemblyDetailGridNaElectricalConfig implements OnDestroy {
  options: MEPGridOptions;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private columnDefinitions: TakeoffAuditTrailAssemblyDetailGridColumnDefinition,
    private translocoService: TranslocoService
  ) {    
      this.options = createGridOptions({
        columns: this.getGridColumns(),
      });
  }

  private getGridColumns() {
    const columns = [
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.installationType,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.material,
      this.columnDefinitions.color,
      this.columnDefinitions.finish,
      this.columnDefinitions.length,
      this.columnDefinitions.count,
      this.columnDefinitions.source,
    ];

    return columns;
  }

  getSourceFilterValues() {
    let sourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.Assemblies,
        translation: this.translocoService.translate(`source.${Catalog.Assemblies}`),
      },
      {
        key: Catalog.Custom,
        translation: this.translocoService.translate(`source.EstimateItems`),
      },
      {
        key: Catalog.ItemLibrary,
        translation: this.translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
      {
        key: Catalog.TopazNaElectrical,
        translation: this.translocoService.translate(`source.${Catalog.TopazNaElectrical}`),
      },
      {
        key: Catalog.CustomAssembly,
        translation: this.translocoService.translate(`source.${Catalog.EstimateAssembly}`),
      },
      {
        key: Catalog.AssemblyLibrary,
        translation: this.translocoService.translate(`source.${Catalog.AssemblyLibrary}`),
      },
      {
        key: Catalog.UpcCode,
        translation: this.translocoService.translate(`source.${Catalog.UpcCode}`),
      },
      {
        key: Catalog.EstimateAssembly,
        translation: this.translocoService.translate(`source.${Catalog.EstimateAssembly}`),
      },
      {
        key: Catalog.TopazComponent,
        translation: this.translocoService.translate(`source.${Catalog.TopazComponent}`),
      },
    ];

    return sourceFilterValues;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
