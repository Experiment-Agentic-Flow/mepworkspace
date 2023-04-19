import { ChangeDetectorRef, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Catalog, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import {
  EstimateLineItemService,
  EstimateTakeoffFacade,
  FilterOptions,
  RequestOptions,
} from '@hcworkspace/takeoff/estimate/data-access';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, EMPTY, Observable, Subject } from 'rxjs';
import { map, switchMap, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import { filter } from 'rxjs/operators';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-takeoff-replace-item',
  templateUrl: './takeoff-audit-trail-item-replace.component.html',
  styleUrls: ['./takeoff-audit-trail-item-replace.component.scss'],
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
  itemsDataSource: DataSource;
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
  private featureTopazDiscoveryUK: boolean;
  featureDevRefactorCustomTakeoff: boolean;

  isTooltipVisible = false;
  isReplaceAllEnabled = false;
  filter: FilterOptions;

  constructor(
    private stateService: StateService,
    private estimateItemService: EstimateLineItemService,
    private changeDetectorRef: ChangeDetectorRef,
    private contentService: TakeoffContentService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {
    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.configureSearchProviders();

    this.stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimateId) => {
      this.filter = {
        estimateId: selectedEstimateId,
        catalog: Catalog.Custom,
      };
      const requestOptions: RequestOptions = {
        filterOptions: this.filter,
      };
      this.itemsDataSource = this.estimateItemService.getDataSourceConfiguration(this.itemsDataSource, requestOptions);
    });
  }

  ngOnInit() {
    this.estimateTakeoffFacade.clearSelectedLineItem();

    this.selectedLineItem$ = this.estimateTakeoffFacade.selectedLineItem$;
    this.estimateTakeoffFacade.selectedLineItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedLineItem) => {
      this.selectedReplacementItem = selectedLineItem;
      if (selectedLineItem != null) {
        this.showMepBusyForSelection.next(false);
        // if the item has the size selected or no size available the replace item button should be enabled
        if (
          selectedLineItem.sizeString ||
          selectedLineItem.sizeString === '' ||
          (selectedLineItem.sizeString == null && selectedLineItem.sizes?.length === 0)
        ) {
          this.enableReplaceItemButton.next(true);
        } else {
          this.enableReplaceItemButton.next(false);
        }
      }
    });

    this.numberOfLineItems$ = this.estimateItemService
      .getItemsCount(this.filter.estimateId, this.itemToReplace?.itemId, this.itemToReplace?.sizeString)
      .pipe(
        map((numberOfLineItems) => numberOfLineItems - 1),
        filter((numberOfLineItems) => numberOfLineItems > 0)
      );

    this.stateService.featureTopazDiscoveryUK$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((featureTopazDiscoveryUK) => (this.featureTopazDiscoveryUK = featureTopazDiscoveryUK));

    this.stateService.featureDevRefactorCustomTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe((featureDevRefactorCustomTakeoff) => {
      this.featureDevRefactorCustomTakeoff = featureDevRefactorCustomTakeoff;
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
    options.api.events.selectedItem$
      .subscribe((selectedItemEvent) => {

        if (selectedItemEvent.data == null) {
          this.estimateTakeoffFacade.setSelectedLineItem(null);
          this.enableReplaceItemButton.next(false);
          return;
        }

        let itemId: string;
        let catalog: Catalog;
        if (selectedItemEvent.providerKey === this.FAVORITES_PROVIDER_KEY) {
          const { source, sourceId } = selectedItemEvent.data as any;
          itemId = sourceId;
          catalog = source as Catalog;
        } else {
          itemId = selectedItemEvent.data.id;
          catalog = selectedItemEvent.providerKey as Catalog;
        }

        if (this.featureTopazDiscoveryUK && catalog == Catalog.Luckins) {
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
    this.enableReplaceItemButton.next(true);
  }

  onTakeoffToolbarItemClick(toolbarItem: ToolbarOptions) {
    this.activeToolbarItemSubject.next(toolbarItem);
    this.estimateTakeoffFacade.setSelectedLineItem(null);
    this.enableReplaceItemButton.next(false);
  }

  onReplaceItemClicked() {
    const isReplaceAllEnabled = this.isReplaceOnCustomItem ? true : this.isReplaceAllEnabled;
    this.estimateTakeoffFacade.replaceEstimateLineItem(
      this.filter.estimateId,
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
    this.activeToolbarItem$
      .pipe(
        switchMap((activeToolbarItem) => {
          let contentProviders: Observable<ContentProvider[]> = EMPTY;

          switch (activeToolbarItem) {
            case ToolbarOptions.Favorites:
              contentProviders = this.stateService.assemblyFavoritesContentProviders$;
              break;
            case ToolbarOptions.Search:
              contentProviders = this.stateService.contentProviders$;
              break;
          }

          return contentProviders;
        })
      )
      .subscribe((providers) => {
        this.contentSearchOptions.providers = providers
          .filter((provider) => provider.providerKey !== Catalog.Assemblies)
          .map((provider) => provider.contentSearchConfig);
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
