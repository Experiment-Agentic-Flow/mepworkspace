import { Injectable } from '@angular/core';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../../application-services/state.service';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/

@Injectable()
export class TakeoffAuditTrailGridNaElectricalConfig {
  options: MEPGridOptions;

  CraftTableAssemblyTakeoff: boolean = false;

  constructor(
    private columnDefinitions: TakeoffAuditTrailGridColumnDefinition,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private licenseFacade: LicenseFacade
  ) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
    this.stateService.currencySymbol$.subscribe((symbol) => {
      this.options.currencySymbol = symbol;
    });

    //To be removed with TruEst_CraftTableAssemblyTakeoff FF
    this.licenseFacade.featureCraftTableAssembly$.subscribe((FF) => {
      this.CraftTableAssemblyTakeoff = FF;
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      ...this.columnDefinitions.workBreakdownExtendedColumns,
      this.columnDefinitions.drawing,
      this.columnDefinitions.quantityCountLength,
      this.columnDefinitions.attachments,
      this.columnDefinitions.price,
      this.columnDefinitions.discountMultiplier,
      this.columnDefinitions.netPrice,
      this.columnDefinitions.labor,
      this.columnDefinitions.priceUnit,
      this.columnDefinitions.laborUnit,
      this.columnDefinitions.totalPrice,
      this.columnDefinitions.totalLabor,
      this.columnDefinitions.origin,
      this.columnDefinitions.source,
    ];
  }

  getSourceFilterValues() {
    let sourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.Assemblies,
        translation: this.translocoService.translate(`source.${Catalog.Assemblies}`),
      },
      { key: Catalog.Custom, translation: this.translocoService.translate(`source.${Catalog.Custom}`) },
      {
        key: Catalog.ItemLibrary,
        translation: this.translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
      {
        key: Catalog.TopazComponent,
        translation: this.translocoService.translate(`source.${Catalog.TopazComponent}`),
      },
      {
        key: Catalog.TopazNaElectrical,
        translation: this.translocoService.translate(`source.${Catalog.TopazNaElectrical}`),
      },
      {
        key: Catalog.CustomAssembly,
        translation: this.translocoService.translate(`source.${Catalog.CustomAssembly}`),
      },
      {
        key: Catalog.AssemblyLibrary,
        translation: this.translocoService.translate(`source.${Catalog.AssemblyLibrary}`),
      },
    ];

    //Logic to be removed with TruEst_CraftTableAssemblyTakeoff FF
    //Removes "Assembly Library" when FF is disabled
    if (!this.CraftTableAssemblyTakeoff) {
      var sourceFilterValuesFF: CatalogTranslated[];
      sourceFilterValuesFF = sourceFilterValues.filter((element) => {
        if (element.key !== Catalog.AssemblyLibrary) {
          return element;
        }
      });
      sourceFilterValues = sourceFilterValuesFF;
    }

    return sourceFilterValues;
  }
}
