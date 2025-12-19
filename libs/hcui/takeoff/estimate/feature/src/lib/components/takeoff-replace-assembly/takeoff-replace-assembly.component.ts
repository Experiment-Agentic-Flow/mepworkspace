import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssembliesTakeoffSearchConfigApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
import { HcuiTakeoffEstimateAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import {
  ContentSearchOptions,
  ContentSearchProviderConfig,
  SharedContentUnifiedSearchFeatureModule,
} from '@hcworkspace/shared/content/unified-search/feature';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { HcuiTakeoffEstimateUiModule, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@jsverse/transloco';
import { DxCheckBoxModule, DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { BehaviorSubject, EMPTY, filter, map, Observable, switchMap, take } from 'rxjs';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';
import { featureScopeName } from '../../transloco.scope';
import { TakeoffAssemblyToReplaceGridComponent } from '../takeoff-assembly-to-replace-grid/takeoff-assembly-to-replace-grid.component';
import { TakeoffSelectedReplacementAssemblyGridComponent } from '../takeoff-selected-replacement-assembly-grid/takeoff-selected-replacement-assembly-grid.component';

@Component({
  selector: 'mep-takeoff-replace-assembly',
  templateUrl: './takeoff-replace-assembly.component.html',
  styleUrls: ['./takeoff-replace-assembly.component.scss'],
  imports: [
    CommonModule,
    DxPopupModule,
    TranslocoDirective,
    TakeoffAssemblyToReplaceGridComponent,
    TakeoffSelectedReplacementAssemblyGridComponent,
    DxTooltipModule,
    DxCheckBoxModule,
    HcuiTakeoffEstimateUiModule,
    SharedContentUnifiedSearchFeatureModule,
    HcuiTakeoffEstimateAssembliesFeatureModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, alias: 'estimateTakeoffFeature' },
    },
  ],
})
export class TakeoffReplaceAssemblyComponent implements OnInit {
  @Input() assemblyToReplace: EstimateLineItem;
  @Output() close = new EventEmitter<void>();

  private estimatesApi = inject(EstimatesApi);
  private authenticateApi = inject(AuthenticateApi);
  private assemblyTakeoffSearchConfigApi = inject(AssembliesTakeoffSearchConfigApi);
  private favoriteListsSearchConfigFactory = inject(FavoriteListsSearchConfigFactory);
  private estimateLineItemService = inject(EstimateLineItemService);
  private destroyRef = inject(DestroyRef);
  private activeToolbarItemSubject = new BehaviorSubject(ToolbarOptions.Assemblies);

  contentProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  assemblyFavoritesContentProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  activeToolbarItem$ = this.activeToolbarItemSubject.asObservable();
  contentSearchOptions = new ContentSearchOptions();
  numberOfAssemblies = 2; // TODO: Remove this hardcoded value and use the observable below
  // numberOfAssemblies$: Observable<number>;

  selectedReplacementAssembly: EstimateLineItem = <EstimateLineItem>{ id: null };
  showReplaceAssemblyDialog = false;
  isReplaceAllEnabled = false;
  estimateId = '';

  ngOnInit(): void {
    this.showReplaceAssemblyDialog = true;

    this.configureSearchProviders();

    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.contentSearchOptions.search.rememberLastUsedProvider = true;
    this.contentSearchOptions.search.lastUsedProviderLocalStorageKey = `last-used-provider-replace-item-${this.authenticateApi.userId()}`;

    // Get the estimate ID
    this.estimatesApi.selectedEstimateId$.pipe(take(1), takeUntilDestroyed(this.destroyRef)).subscribe((selectedEstimateId) => {
      this.estimateId = selectedEstimateId;
    });

    // TODO: Uncomment this when testing is done
    // Get the count of identical assemblies
    // this.numberOfAssemblies$ = this.estimateLineItemService
    //   .getItemsCount(this.estimateId, this.assemblyToReplace?.itemId, this.assemblyToReplace?.sizeString)
    //   .pipe(
    //     map((numberOfAssemblies) => numberOfAssemblies - 1),
    //     filter((numberOfAssemblies) => numberOfAssemblies > 0)
    //   );
  }

  onClose(): void {
    this.showReplaceAssemblyDialog = false;
    this.close.emit();
  }

  onReplaceAssembly(): void {
    // TODO: Implement replace assembly logic
    this.onClose();
  }

  onReplaceCheckboxChange(event: any): void {
    if (event.value) {
      this.isReplaceAllEnabled = true;
    } else {
      this.isReplaceAllEnabled = false;
    }
  }

  onTakeoffToolbarItemClick(toolbarItem: ToolbarOptions) {
    this.activeToolbarItemSubject.next(toolbarItem);
  }

  get toolbarOptions() {
    return ToolbarOptions;
  }

  private configureSearchProviders() {
    this.activeToolbarItem$
      .pipe(
        switchMap((activeToolbarItem) => {
          let contentSearchProviderConfigs: Observable<ContentSearchProviderConfig[]> = EMPTY;

          this.assemblyFavoritesContentProviderConfigs$ = this.estimatesApi.selectedEstimate$.pipe(
            switchMap((selectedEstimate) => {
              return this.favoriteListsSearchConfigFactory
                .getSearchConfig(
                  selectedEstimate.region,
                  Object.values(Catalog).filter(
                    (value) => value == Catalog.Assemblies || value == Catalog.AssemblyLibrary
                  )
                )
                .pipe(map((searchConfig) => [searchConfig]));
            })
          );

          switch (activeToolbarItem) {
            case ToolbarOptions.Assemblies:
              contentSearchProviderConfigs = this.assemblyTakeoffSearchConfigApi.searchProviderConfigs$.pipe(take(1));
              break;
            case ToolbarOptions.Favorites:
              contentSearchProviderConfigs = this.assemblyFavoritesContentProviderConfigs$.pipe(take(1));
              break;
          }
          return contentSearchProviderConfigs;
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((contentSearchProviderConfigs) => {
        this.contentSearchOptions.providers = contentSearchProviderConfigs;
      });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    return;
  }

  onEstimateAssemblySelected(selectedItem: EstimateLineItem) {
    return;
  }
}
