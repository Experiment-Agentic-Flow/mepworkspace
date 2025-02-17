import { Component, Inject, Input, OnInit } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import {
  ContentSearchOptions,
  ContentSearchProviderConfig,
  SharedContentUnifiedSearchFeatureModule,
} from '@hcworkspace/shared/content/unified-search/feature';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  AssemblyItemUi,
  CalculationBaseType,
  ContentSearchType,
  ItemSourceType,
  MeasureType,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { combineLatest, Observable } from 'rxjs';
import { map, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { featureScopeFactory } from '../../transloco.scope';
import { AssembliesContentSearchConfigFactoryService } from '../../services/assemblies-content-search-config-factory.service';


@Component({
  selector: 'mep-assembly-content-search',
  templateUrl: './assembly-content-search.component.html',
  styleUrls: ['./assembly-content-search.component.scss'],
  standalone: true,
  imports: [
    TranslocoDirective, 
    AngularSvgIconModule, 
    DxToolbarModule, 
    SharedContentUnifiedSearchFeatureModule,
  ],
  providers: [
    MepToastService,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    AssembliesContentSearchConfigFactoryService
  ],
})
export class AssemblyContentSearchComponent implements OnInit {
  libraryContentSearchOptions = new ContentSearchOptions();
  assembliesContentSearchOptions = new ContentSearchOptions();
  assembliesProviderConfig$: Observable<ContentSearchProviderConfig[]>;

  private readonly Items_Limit = 100;

   @Input() assemblyCategory: string;

   get contentSearchType() {
    return ContentSearchType;
    }

    activeSearchTab = ContentSearchType.Library

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private assembliesFacade: AssembliesFacade,
    private toastService: MepToastService,
    private itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory,
    private applicationSettingsApi: ApplicationSettingsApi,
    private assembliesContentSearchConfigFactoryService: AssembliesContentSearchConfigFactoryService
  ) {
    this.libraryContentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'assemblies.assembliesContentSearch.addButtonText'
    );
    this.libraryContentSearchOptions.actions.addSearchItem.isTooltipVisible = true;
    this.libraryContentSearchOptions.actions.addSearchItem.tooltipDisabledText = this.translocoService.translateObject(
      'assemblies.assembliesContentSearch.addButtonDisabledTooltip'
    );
    this.libraryContentSearchOptions.actions.addSearchItem.tooltipEnabledText = this.translocoService.translateObject(
      'assemblies.assembliesContentSearch.addButtonTooltip'
    );

    this.assembliesContentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'assemblies.assembliesContentSearch.addButtonText'
    );
    this.assembliesContentSearchOptions.actions.addSearchItem.isTooltipVisible = true;
    this.assembliesContentSearchOptions.actions.addSearchItem.tooltipDisabledText = this.translocoService.translateObject(
      'assemblies.assembliesContentSearch.addButtonDisabledTooltip'
    );
    this.assembliesContentSearchOptions.actions.addSearchItem.tooltipEnabledText = this.translocoService.translateObject(
      'assemblies.assembliesContentSearch.addButtonTooltip'
    );
  }

  ngOnInit() {
    this.assembliesProviderConfig$ = this.assembliesContentSearchConfigFactoryService.searchProviderConfigs$.pipe(take(1));

    this.assembliesProviderConfig$.pipe(take(1)).subscribe((providers) => {
      this.assembliesContentSearchOptions.providers.push(...providers);
    });

    const itemLibrarySearchConfig = this.itemLibrarySearchConfigFactory
      .getSearchConfig(this.applicationSettingsApi.region())
      .pipe(map((searchConfig) => [searchConfig]));

    return combineLatest([this.stateService.contentSearchProvidersConfig$, itemLibrarySearchConfig])
      .pipe(map(([config1, config2]) => [...config1, ...config2]))
      .subscribe((providers) => {
        this.libraryContentSearchOptions.providers.push(...providers);
      });
  }

  onLibraryContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemsAdded$
      .pipe(withLatestFrom(this.assembliesFacade.assemblyItems$))
      .subscribe(([item, assemblyItems]) => {
        if (assemblyItems.length >= this.Items_Limit) {
          this.toastService.error(
            this.translocoService.translate('assemblies.assembliesContentSearch.addItemFailMessage', {
              limit: this.Items_Limit,
            })
          );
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

  onAssembliesContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemsAdded$
      .pipe(withLatestFrom(this.assembliesFacade.assemblyItems$))
      .subscribe(([item, assemblyItems]) => {
        if (assemblyItems.length >= this.Items_Limit) {
          this.toastService.error(
            this.translocoService.translate('assemblies.assembliesContentSearch.addItemFailMessage', {
              limit: this.Items_Limit,
            })
          );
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

  onToolbarItemClick(contentSearchType: ContentSearchType) {
    this.activeSearchTab = contentSearchType;
    switch (contentSearchType) {
      case ContentSearchType.Library:

        break;
      case ContentSearchType.Library:
        break;
      }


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
      calculationBase:
        itemData0.measureType === MeasureType.Length ? CalculationBaseType.Length : CalculationBaseType.Count,
      measureType: itemData0.measureType, //Used to display proper icon in the grid
      quantity: 1,
      frequency: 1,
      itemDescription: itemData0.itemDescription,
      size: itemData0.size,
      price: itemData0.unitPrice ?? 0,
      labor: itemData0.laborHours ?? 0,
      priceUnit: priceUnit,
      laborUnit: laborUnit,
      catalogNumber: itemData0.catalogNumber,
      manufacturerName: itemData0.manufacturerName,
      installationType: itemData0.installationType,
      color: itemData0.color,
      material: itemData0.material,
      finish: itemData0.finish,
    };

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
      calculationBase:
        itemData0.itemProps.measureType.toLowerCase() === MeasureType.Length.toLowerCase()
          ? CalculationBaseType.Length
          : CalculationBaseType.Count, // The measureType from CustomLibrary is always in lowercase
      measureType:
        itemData0.itemProps.measureType.toLowerCase() === MeasureType.Count.toLowerCase()
          ? MeasureType.Count
          : MeasureType.Length, //Used to display proper icon in the grid
      quantity: 1,
      frequency: 1,
      itemDescription: itemData0.description,
      size: itemData0.itemProps.size,
      price: itemData0.itemProps.unitPrice ?? 0,
      labor: itemData0.itemProps.laborHours ?? 0,
      priceUnit: priceUnit,
      laborUnit: laborUnit,
      catalogNumber: itemData0.itemProps.catalogNumber,
      manufacturerName: itemData0.itemProps.manufacturerName,
      installationType: null,
      color: null,
      material: itemData0.itemProps.material,
      finish: null,
    };

    return assemblyItem;
  }


}
