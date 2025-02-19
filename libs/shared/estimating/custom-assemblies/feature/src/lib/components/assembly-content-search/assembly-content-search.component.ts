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
          this.assembliesFacade.addSearchItem(item);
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
          this.assembliesFacade.addSearchedAssemblyItems(item);
        }
        
      });
  }

  onToolbarItemClick(contentSearchType: ContentSearchType) {
    this.activeSearchTab = contentSearchType;
  }
}
