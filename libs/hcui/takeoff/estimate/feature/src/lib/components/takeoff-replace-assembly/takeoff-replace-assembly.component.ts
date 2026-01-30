import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssembliesTakeoffSearchConfigApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
import { AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiTakeoffEstimateAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import {
  ContentSearchOptions,
  ContentSearchProviderConfig,
  SharedContentUnifiedSearchFeatureModule,
} from '@hcworkspace/shared/content/unified-search/feature';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { HcuiTakeoffEstimateUiModule, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@jsverse/transloco';
import { DxCheckBoxModule, DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { BehaviorSubject, EMPTY, filter, map, Observable, switchMap, take } from 'rxjs';
import { TakeoffContentService } from '../../services/takeoff-content.service';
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
  @Output() replacementSuccess = new EventEmitter<void>();

  private estimatesApi = inject(EstimatesApi);
  private authenticateApi = inject(AuthenticateApi);
  private assemblyTakeoffSearchConfigApi = inject(AssembliesTakeoffSearchConfigApi);
  private favoriteListsSearchConfigFactory = inject(FavoriteListsSearchConfigFactory);
  private estimateLineItemService = inject(EstimateLineItemService);
  private estimateTakeoffFacade: EstimateTakeoffFacade = inject(EstimateTakeoffFacade);
  private assemblyTakeoffService = inject(AssemblyTakeoffService);
  private destroyRef = inject(DestroyRef);
  private contentService = inject(TakeoffContentService);
  private activeToolbarItemSubject = new BehaviorSubject(ToolbarOptions.Assemblies);

  readonly FAVORITES_PROVIDER_KEY = 'favorites';
  contentProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  assemblyFavoritesContentProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  activeToolbarItem$ = this.activeToolbarItemSubject.asObservable();
  selectedReplacementAssembly$ = this.estimateTakeoffFacade.selectedLineItem$;
  contentSearchOptions = new ContentSearchOptions();
  numberOfAssemblies$: Observable<number>;
  showReplaceAssemblyDialog = false;
  isReplaceAllEnabled = false;
  estimateId = '';
  originalAssemblyLengthAndCount: { length: number; count: number } = { length: 0, count: 0 };

  readonly selectedReplacementAssembly = toSignal(this.estimateTakeoffFacade.selectedLineItem$, { initialValue: null });

  private readonly lastKnownMismatchState = signal<boolean>(false);

  readonly isTakeoffTypeMismatch = computed(() => {
    const replacement = this.selectedReplacementAssembly();
    const original = this.assemblyToReplace;

    if (!replacement || !original) return this.lastKnownMismatchState();

    return replacement.assemblyType !== original.assemblyType;
  });

  readonly warningIconPath = computed(() =>
    this.isTakeoffTypeMismatch()
      ? 'assets/shared/images/warning_outline_red.svg'
      : 'assets/shared/images/warning_outline_black.svg'
  );

  readonly canReplaceAssembly = computed(() => {
    return this.selectedReplacementAssembly() !== null && !this.isTakeoffTypeMismatch();
  });

  constructor() {
    effect(() => {
      const replacement = this.selectedReplacementAssembly();
      if (replacement && this.assemblyToReplace) {
        const isMismatch = replacement.assemblyType !== this.assemblyToReplace.assemblyType;
        this.lastKnownMismatchState.set(isMismatch);
      }
    });
  }

  ngOnInit(): void {
    this.showReplaceAssemblyDialog = true;

    this.originalAssemblyLengthAndCount = {
      length: this.assemblyToReplace?.assemblyLength ?? 0,
      count: this.assemblyToReplace?.assemblyCount ?? 0,
    };

    this.configureSearchProviders();

    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.contentSearchOptions.search.rememberLastUsedProvider = true;
    this.contentSearchOptions.search.lastUsedProviderLocalStorageKey = `last-used-provider-replace-item-${this.authenticateApi.userId()}`;

    this.estimatesApi.selectedEstimateId$
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe((selectedEstimateId) => {
        this.estimateId = selectedEstimateId;

        this.numberOfAssemblies$ = this.estimateLineItemService
          .getItemsCount(this.estimateId, this.assemblyToReplace?.itemId, null)
          .pipe(
            map((numberOfAssemblies) => numberOfAssemblies),
            filter((numberOfAssemblies) => numberOfAssemblies > 1)
          );
      });

    // Subscribe to assembly replacement success
    this.estimateTakeoffFacade.isAssemblyReplaced$
      .pipe(
        filter((success) => success),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.replacementSuccess.emit();
        this.onClose();
      });
  }

  onClose(): void {
    this.showReplaceAssemblyDialog = false;
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.close.emit();
  }

  onReplaceAssembly(): void {
    const replacement = this.selectedReplacementAssembly();
    if (!replacement || !this.assemblyToReplace) {
      return;
    }

    this.estimateTakeoffFacade.replaceAssembly(
      this.estimateId,
      this.assemblyToReplace,
      replacement,
      this.isReplaceAllEnabled
    );
  }

  onReplaceCheckboxChange(event: any): void {
    this.isReplaceAllEnabled = event.value;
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
    options.api.events.selectedItem$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((selectedItemEvent) => {
      if (!selectedItemEvent.data) {
        this.estimateTakeoffFacade.setSelectedLineItem(null);
        return;
      }

      let itemId: string;
      let catalog: Catalog;
      if (selectedItemEvent.providerKey === this.FAVORITES_PROVIDER_KEY) {
        const { source, sourceIdentifier } = selectedItemEvent.data as any;
        itemId = sourceIdentifier;
        catalog = source as Catalog;
      } else {
        itemId = selectedItemEvent.data.id;
        catalog = selectedItemEvent.providerKey as Catalog;
      }

      this.estimateTakeoffFacade.setSelectedLineItem(null);
      this.contentService.prepareContentForTakeoff(itemId, catalog);
    });
  }

  onEstimateAssemblySelected(selectedItems: EstimateLineItem[]): void {
    if (!selectedItems?.length) return;

    const selectedAssembly = selectedItems[0];
    this.loadAndSetSelectedAssembly(selectedAssembly);
  }

  private loadAndSetSelectedAssembly(assembly: EstimateLineItem): void {
    this.assemblyTakeoffService
      .getAssemblyContents(assembly.estimateId, assembly.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((components) => {
        const updatedAssembly: EstimateLineItem = {
          ...assembly,
          children: components,
          assemblyType: this.calculateAssemblyType(components),
        };
        this.estimateTakeoffFacade.setSelectedLineItem(updatedAssembly);
      });
  }

  private calculateAssemblyType(components: EstimateLineItem[]): AssemblyType | null {
    if (!components?.length) return null;

    const hasCount = components.some((component) => component.measureType === ItemMeasureType.Count);
    const hasLength = components.some((component) => component.measureType === ItemMeasureType.Length);

    if (hasCount && hasLength) return AssemblyType.LengthAndCount;
    if (hasCount) return AssemblyType.Count;
    if (hasLength) return AssemblyType.Length;
    return null;
  }
}
