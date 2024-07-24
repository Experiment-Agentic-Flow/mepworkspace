import { Component, OnInit } from '@angular/core';
import { ContentSearchOptions, SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyItemUi, CalculationBaseType, ItemSourceType, MeasureType } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { map, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { featureScopeFactory } from '../../transloco.scope';
import { Guid } from 'guid-typescript';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { combineLatest } from 'rxjs';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';


@Component({
  selector: 'mep-assembly-content-search',
  templateUrl: './assembly-content-search.component.html',
  styleUrls: ['./assembly-content-search.component.scss'],
  standalone: true,
  imports: [
    TranslocoDirective,
    AngularSvgIconModule,
    DxToolbarModule,
    SharedContentUnifiedSearchFeatureModule
  ],
  providers: [
    MepToastService,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ]
})
export class AssemblyContentSearchComponent implements OnInit {
  contentSearchOptions = new ContentSearchOptions();
  assemblyItemsEnhancements: boolean = false;
  private readonly Items_Limit = 100;

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private assembliesFacade: AssembliesFacade,
    private toastService: MepToastService,
    private itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory,
    private applicationSettingsApi: ApplicationSettingsApi,
  ) {
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'assemblies.assembliesContentSearch.addButtonText'
    );
    this.contentSearchOptions.actions.addSearchItem.isTooltipVisible = true;
    this.contentSearchOptions.actions.addSearchItem.tooltipDisabledText = this.translocoService.translateObject(
      'assemblies.assembliesContentSearch.addButtonDisabledTooltip'
    );
    this.contentSearchOptions.actions.addSearchItem.tooltipEnabledText = this.translocoService.translateObject(
      'assemblies.assembliesContentSearch.addButtonTooltip'
    );
  }

  ngOnInit() {
    const searchConfigs = this.stateService.contentProviders$.pipe(
      map((providers) =>
        providers
          .filter((provider) => provider.providerKey !== Catalog.ItemLibrary && provider.providerKey !== Catalog.Assemblies)
          .map((provider) => provider.contentSearchConfig)
      )
    );
    this.stateService.assemblyItemsEnhancements$
      .pipe(take(1))
      .subscribe((assemblyItemsEnhancements) => {
        this.assemblyItemsEnhancements = assemblyItemsEnhancements
      });
    const itemLibrarySearchConfig = this.itemLibrarySearchConfigFactory
      .getSearchConfig(this.applicationSettingsApi.region())
      .pipe(map((searchConfig) => [searchConfig]));

    return combineLatest([searchConfigs, itemLibrarySearchConfig]).pipe(
      map(([config1, config2]) => [...config1, ...config2])
    ).subscribe((providers) => {
      this.contentSearchOptions.providers.push(...providers);

    });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemsAdded$.pipe(withLatestFrom(this.assembliesFacade.assemblyItems$)).subscribe(([item, assemblyItems]) => {

      if (assemblyItems.length >= this.Items_Limit) {
        this.toastService.error(this.translocoService.translate('assemblies.assembliesContentSearch.addItemFailMessage', { limit: this.Items_Limit }));
      } else {
        let assemblyItem: AssemblyItemUi;
        if (item.providerKey === Catalog.ItemLibrary) {
          assemblyItem = this.convertFromItemLibraryItemToAssemblyItem(item);
        } else {
          assemblyItem = this.convertFromTopazToAssemblyItem(item);
        }
        this.assembliesFacade.addAssemblyItem(assemblyItem);
      }
    });
  }

  private convertFromTopazToAssemblyItem(topazItem: any) {
    let itemData0 = topazItem.data[0];

    let priceUnit = 1;
    if (itemData0.priceQuantity) {
      priceUnit = itemData0.priceQuantity;
    } else if (itemData0.laborQuantity) {
      priceUnit = itemData0.laborQuantity;
    }
    let laborUnit = 1;
    if (itemData0.laborQuantity) {
      laborUnit = itemData0.laborQuantity;
    } else if (itemData0.priceQuantity) {
      laborUnit = itemData0.priceQuantity;
    }

    let assemblyItem = {
      id: Guid.create().toString(), //Temporary id to be replaced by the backend (it is required to make edit individual items on the grid)
      sourceId: itemData0.id,
      source: ItemSourceType.Topaz,
      calculationBase: CalculationBaseType.Count, //The item type should always be count
      measureType: itemData0.measureType, //Used to display proper icon in the grid
      quantity: 1,
      frequency: 1,
      itemDescription: itemData0.itemDescription,
      size: itemData0.size,
      price: itemData0.unitPrice ?? 0,
      labor: itemData0.laborHours ?? 0,
      priceUnit: priceUnit,
      laborUnit: laborUnit
    };

    //Set the correct calculation base if the feature flag is enabled
    if (this.assemblyItemsEnhancements) {
      assemblyItem.calculationBase = itemData0.measureType === MeasureType.Length
        ? CalculationBaseType.Length : CalculationBaseType.Count;
    }

    return assemblyItem;
  }

  private convertFromItemLibraryItemToAssemblyItem(item: any) {
    let itemData0 = item.data[0];

    let priceUnit = 1;
    if (itemData0.itemProps.priceQuantity) {
      priceUnit = itemData0.itemProps.priceQuantity;
    } else if (itemData0.itemProps.laborQuantity) {
      priceUnit = itemData0.itemProps.laborQuantity;
    }
    let laborUnit = 1;
    if (itemData0.itemProps.laborQuantity) {
      laborUnit = itemData0.itemProps.laborQuantity;
    } else if (itemData0.itemProps.priceQuantity) {
      laborUnit = itemData0.itemProps.priceQuantity;
    }

    let assemblyItem = {
      id: Guid.create().toString(), //Temporary id to be replaced by the backend (it is required to make edit individual items on the grid)
      sourceId: itemData0.id,
      source: ItemSourceType.ContentListManager,
      calculationBase: CalculationBaseType.Count, //The item type should always be count
      measureType: itemData0.itemProps.measureType.toLowerCase() === MeasureType.Count.toLowerCase() ? MeasureType.Count : MeasureType.Length, //Used to display proper icon in the grid
      quantity: 1,
      frequency: 1,
      itemDescription: itemData0.description,
      size: itemData0.itemProps.size,
      price: itemData0.itemProps.unitPrice ?? 0,
      labor: itemData0.itemProps.laborHours ?? 0,
      priceUnit: priceUnit,
      laborUnit: laborUnit
    }

    //Set the correct calculation base if the feature flag is enabled
    if (this.assemblyItemsEnhancements) {
      assemblyItem.calculationBase = itemData0.itemProps.measureType === MeasureType.Length
        ? CalculationBaseType.Length : CalculationBaseType.Count;
    }

    return assemblyItem;
  }
}
