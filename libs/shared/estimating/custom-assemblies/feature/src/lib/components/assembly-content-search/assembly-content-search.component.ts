import { Component, Input, OnInit } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import {
  ContentSearchOptions,
  ContentSearchProviderConfig,
  SharedContentUnifiedSearchFeatureModule,
} from '@hcworkspace/shared/content/unified-search/feature';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  ContentSearchType,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { AssembliesSearchConfigFactoryService } from '../../services/assemblies-search-config-factory.service';
import { combineLatest, Observable } from 'rxjs';
import { map, take, withLatestFrom } from 'rxjs/operators';
import { featureScopeFactory } from '../../transloco.scope';
import { AssembliesContentSearchConfigFactoryService } from '../../services/assemblies-content-search-config-factory.service';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';


@Component({
    selector: 'mep-assembly-content-search',
    templateUrl: './assembly-content-search.component.html',
    styleUrls: ['./assembly-content-search.component.scss'],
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
    ]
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
    private translocoService: TranslocoService,
    private assembliesFacade: AssembliesFacade,
    private toastService: MepToastService,
    private itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory,
    private applicationSettingsApi: ApplicationSettingsApi,
    private assembliesSearchConfigFactoryService: AssembliesSearchConfigFactoryService,
    private assembliesContentSearchConfigFactoryService: AssembliesContentSearchConfigFactoryService,
    private authenticateApi: AuthenticateApi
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
    this.libraryContentSearchOptions.search.rememberLastUsedProvider = true;
    this.libraryContentSearchOptions.search.lastUsedProviderLocalStorageKey = `last-used-provider-assembly-library-${this.authenticateApi.userId()}`;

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
    this.assembliesContentSearchOptions.search.rememberLastUsedProvider = true;
    this.assembliesContentSearchOptions.search.lastUsedProviderLocalStorageKey = `last-used-provider-assembly-assemblies-${this.authenticateApi.userId()}`;
    this.assembliesContentSearchOptions.searchResults.pageSize = 50;
  }

  ngOnInit() {
    if (this.assemblyCategory === AssemblyCategory.Designation) {
      this.assembliesProviderConfig$ = this.assembliesContentSearchConfigFactoryService.designationsSearchProviderConfigs$.pipe(take(1));
    }
    else{
      this.assembliesProviderConfig$ = this.assembliesContentSearchConfigFactoryService.assemblyLibrarySearchProviderConfigs$.pipe(take(1));
    }
   
    this.assembliesProviderConfig$.pipe(take(1)).subscribe((providers) => {
      this.assembliesContentSearchOptions.providers.push(...providers);
    });

    const itemLibrarySearchConfig = this.itemLibrarySearchConfigFactory
      .getSearchConfig(this.applicationSettingsApi.region())
      .pipe(map((searchConfig) => [searchConfig]));

    return combineLatest([this.assembliesSearchConfigFactoryService.contentSearchProvidersConfig$, itemLibrarySearchConfig])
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
          this.assembliesFacade.addSearchItem(item, this.assemblyCategory);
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
