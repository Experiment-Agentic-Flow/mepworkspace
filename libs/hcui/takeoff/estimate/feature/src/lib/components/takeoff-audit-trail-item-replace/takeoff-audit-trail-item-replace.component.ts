import { ChangeDetectorRef, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Catalog, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { ContentSearchOptions, ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { BehaviorSubject, EMPTY, Observable, Subject } from 'rxjs';
import { filter, map, switchMap, take, takeUntil } from 'rxjs/operators';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LibraryTakeoffSearchConfigFactory } from '../../services/library-takeoff-search-config.factory';
import { ContentProviderFactory } from '../../services/content-provider.factory';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';

@Component({
  selector: 'mep-takeoff-replace-item',
  templateUrl: './takeoff-audit-trail-item-replace.component.html',
  styleUrls: ['./takeoff-audit-trail-item-replace.component.scss'],
  standalone: false
})
export class TakeoffReplaceItemComponent implements OnInit, OnDestroy {
  @Input() isOpen = false;
  @Input() itemToReplace: EstimateLineItem;
  @Input() hasGraphicalTakeoff: boolean;
  @Input() isReplaceOnCustomItem = false;

  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() closeReplaceItemSlider = new EventEmitter();
  @Output() replacementSuccess = new EventEmitter();

  readonly FAVORITES_PROVIDER_KEY = 'favorites';
  contentSearchOptions = new ContentSearchOptions();
  selectedLineItem$: Observable<EstimateLineItem>;
  numberOfLineItems$: Observable<number>;
  selectedReplacementItem: EstimateLineItem;
  private activeToolbarItemSubject = new BehaviorSubject(ToolbarOptions.Search);
  activeToolbarItem$ = this.activeToolbarItemSubject.asObservable();
  private enableReplaceItemButton = new BehaviorSubject<boolean>(false);
  isReplaceItemButtonEnabled$ = this.enableReplaceItemButton.asObservable();
  private showMepBusyForSelection = new BehaviorSubject<boolean>(false);
  isMepBusyShownForSelection$ = this.showMepBusyForSelection.asObservable();
  private readonly unsubscribe$ = new Subject<void>();
  assemblyFavoritesContentProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  contentProviders$: Observable<ContentProvider[]>;
  contentProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  isTooltipVisible = false;
  isReplaceAllEnabled = false;
  estimateId = '';

  constructor(
    private estimateItemService: EstimateLineItemService,
    private changeDetectorRef: ChangeDetectorRef,
    private contentService: TakeoffContentService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private customItemsTakeoffFacade: CustomItemsTakeoffFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private authenticateApi: AuthenticateApi,
    private libraryTakeoffSearchConfigFactory: LibraryTakeoffSearchConfigFactory,
    private estimatesApi: EstimatesApi,
    private favoriteListsSearchConfigFactory: FavoriteListsSearchConfigFactory,

  ) {
    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.contentSearchOptions.search.rememberLastUsedProvider = true;
    this.contentSearchOptions.search.lastUsedProviderLocalStorageKey = `last-used-provider-replace-item-${this.authenticateApi.userId()}`;
    this.configureSearchProviders();

    this.estimatesApi.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimateId) => {
      this.estimateId = selectedEstimateId;
    });

  }
  
  ngOnInit() {
    this.estimateTakeoffFacade.clearSelectedLineItem();

    this.selectedLineItem$ = this.estimateTakeoffFacade.selectedLineItem$;
    this.estimateTakeoffFacade.selectedLineItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedLineItem) => {
      this.selectedReplacementItem = selectedLineItem;
      let canReplaceItem = false;
      if (selectedLineItem) {
        this.showMepBusyForSelection.next(false);
        // if the item has the size selected or no size available the replace item button should be enabled
        canReplaceItem = Boolean(
          selectedLineItem.sizeString ||
            selectedLineItem.sizeString === '' ||
            (selectedLineItem.sizeString === null && selectedLineItem.sizes?.length === 0)
          );
        }
        this.enableReplaceItemButton.next(canReplaceItem);
      });
      
      this.numberOfLineItems$ = this.estimateItemService
      .getItemsCount(this.estimateId, this.itemToReplace?.itemId, this.itemToReplace?.sizeString)
      .pipe(
        map((numberOfLineItems) => numberOfLineItems - 1),
        filter((numberOfLineItems) => numberOfLineItems > 0)
      );
      
      this.customItemsTakeoffFacade.replaceItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((lineItem) => {
        this.itemToReplace = lineItem;
        this.isReplaceOnCustomItem = true;
        this.isOpen = true;
      });
      
  }

  get toolbarOptions() {
    return ToolbarOptions;
  }

  clickOnOutsideOfSliderPanel(event: MouseEvent) {
    if (event.currentTarget === event.target) {
      this.onClose();
    }
  }

  onReplaceCheckboxChange(event) {
    if (event.value) {
      this.isReplaceAllEnabled = true;
    } else {
      this.isReplaceAllEnabled = false;
    }
  }

  onClose() {
    this.closeReplaceItemSlider.emit();
    this.closePanel();
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.selectedItem$.subscribe((selectedItemEvent) => {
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

      if (catalog === Catalog.Luckins) {
        this.toastService.error(
          this.translocoService.translate('estimateTakeoffFeature.replaceItem.replaceFavoritesLuckinsError')
        );
        return;
      }
      this.estimateTakeoffFacade.setSelectedLineItem(null);
      this.showMepBusyForSelection.next(true);
      this.contentService.prepareContentForTakeoff(itemId, catalog);
    });
  }

  onCustomItemSelectionChanged(selectedItems: EstimateLineItem[]) {
    this.estimateTakeoffFacade.setSelectedLineItem(selectedItems[0]);
  }

  onTakeoffToolbarItemClick(toolbarItem: ToolbarOptions) {
    this.activeToolbarItemSubject.next(toolbarItem);
    this.estimateTakeoffFacade.setSelectedLineItem(null);
  }

  onReplaceItemClicked() {
    const isReplaceAllEnabled = this.isReplaceOnCustomItem ? true : this.isReplaceAllEnabled;
    this.estimateTakeoffFacade.replaceEstimateLineItem(
      this.estimateId,
      this.itemToReplace,
      this.selectedReplacementItem,
      isReplaceAllEnabled
    );
    this.estimateLineItemReplaceSuccess();
    this.estimateLineItemReplaceFailure();
  }

  setTooltipVisibility() {
    this.isTooltipVisible = !this.isTooltipVisible;
  }

  private closePanel() {
    this.isOpen = false;
    this.isOpenChange.emit(this.isOpen);
  }

  private configureSearchProviders() {
    this.contentProviderConfigs$ = this.libraryTakeoffSearchConfigFactory.getSearchConfigs();

      this.assemblyFavoritesContentProviderConfigs$ = this.estimatesApi.selectedEstimate$.pipe(
        switchMap((selectedEstimate) => {
          return this.favoriteListsSearchConfigFactory
            .getSearchConfig(
              selectedEstimate.region,
              Object.values(Catalog).filter((value) => value !== Catalog.Assemblies && value !== Catalog.AssemblyLibrary)
            )
            .pipe(map((searchConfig) => [searchConfig]));
        })
      );

    this.activeToolbarItem$
      .pipe(
        switchMap((activeToolbarItem) => {
          let contentSearchProviderConfigs: Observable<ContentSearchProviderConfig[]> = EMPTY;

          switch (activeToolbarItem) {
            case ToolbarOptions.Favorites:
              contentSearchProviderConfigs = this.assemblyFavoritesContentProviderConfigs$;
              break;
            case ToolbarOptions.Search:
              contentSearchProviderConfigs = this.contentProviderConfigs$;
              break;
          }
          return contentSearchProviderConfigs;
        })
      )
      .subscribe((contentSearchProviderConfigs) => {
        this.contentSearchOptions.providers = contentSearchProviderConfigs;
      });
  }

  private estimateLineItemReplaceSuccess() {
    this.estimateTakeoffFacade.isLineItemReplaced$
      .pipe(
        filter((success) => success),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.closePanel();
        this.replacementSuccess.emit();
      });
  }

  private estimateLineItemReplaceFailure() {
    this.estimateTakeoffFacade.isLineItemError$
      .pipe(
        filter((error) => error),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.changeDetectorRef.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
