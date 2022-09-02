import { ChangeDetectorRef, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Catalog, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import {
  EstimateLineItemService,
  EstimateTakeoffFacade,
  FilterOptions,
  RequestOptions,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ToolbarOptions } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, combineLatest, EMPTY, Observable, Subject } from 'rxjs';
import { map, switchMap, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import { TranslocoService } from '@ngneat/transloco';
import { filter } from 'rxjs/operators';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';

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

  FAVORITES_PROVIDER_KEY = 'favorites';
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

  isTooltipVisible = false;
  scopeRegistrationDelay = 1000;
  isReplaceAllEnabled = false;
  filter: FilterOptions;

  constructor(
    private stateService: StateService,
    private estimateItemService: EstimateLineItemService,
    private changeDetectorRef: ChangeDetectorRef,
    private toastService: ToastService,
    private contentService: TakeoffContentService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private translocoService: TranslocoService
  ) {
    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.configureSearchProviders();

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([selectedEstimateId, accessToken]) => {
        this.filter = {
          estimateId: selectedEstimateId,
          catalog: Catalog.Custom,
        };
        const requestOptions: RequestOptions = {
          authorizationToken: accessToken,
          filterOptions: this.filter,
        };
        this.itemsDataSource = this.estimateItemService.getDataSourceConfiguration(
          this.itemsDataSource,
          requestOptions
        );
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
      .pipe(withLatestFrom(this.stateService.contentProviders$))
      .subscribe(([selectedItemEvent, contentProviders]) => {
        if (selectedItemEvent.data == null) {
          this.estimateTakeoffFacade.setSelectedLineItem(null);
          this.enableReplaceItemButton.next(false);
          return;
        }

        let itemId: string;
        let itemProviderKey: string;
        if (selectedItemEvent.providerKey === this.FAVORITES_PROVIDER_KEY) {
          itemId = (selectedItemEvent.data as any).sourceId;
          itemProviderKey = this.getContentProviderKey(selectedItemEvent, contentProviders);
        } else {
          itemId = selectedItemEvent.data.id;
          itemProviderKey = selectedItemEvent.providerKey;
        }

        this.estimateTakeoffFacade.setSelectedLineItem(null);
        this.showMepBusyForSelection.next(true);
        this.contentService.prepareContentForTakeoff(itemId, itemProviderKey);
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
    const requestData = {
      estimateId: this.filter.estimateId,
      isReplaceAllEnabled: this.isReplaceOnCustomItem ? true : this.isReplaceAllEnabled,
      itemId: this.itemToReplace.itemId,
      itemToReplaceId: this.itemToReplace.id,
      sizeString: this.itemToReplace.sizeString,
      selectedLineItem: this.selectedReplacementItem,
    };

    this.estimateItemService
      .replaceEstimateLineItem(requestData)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(
        () => {
          this.toastService.success(this.translocoService.translate('estimateTakeoff.replaceItem.successReplace'));
          this.closePanel();
          this.replacementSuccess.emit();
        },
        () => {
          this.toastService.error(this.translocoService.translate('estimateTakeoff.replaceItem.failedReplace'));
          this.changeDetectorRef.markForCheck();
        }
      );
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
          .filter((provider) => provider.providerKey !== 'assemblies')
          .map((provider) => provider.contentSearchConfig);
      });
  }

  private getContentProviderKey(addedItem: any, contentProviders: ContentProvider[]): string {
    switch (addedItem.data.source) {
      case Catalog.Assemblies:
        return 'assemblies';
      case Catalog.BuildingData:
        return 'building-data';
      case Catalog.ItemLibrary:
        return 'item-library';
      case Catalog.Luckins:
        return 'luckins-uk';
      case Catalog.LuckinsIGH:
        return 'luckins-igh';
      case Catalog.TopazNaElectrical:
        return contentProviders.find(
          (provider) =>
            provider.providerKey === 'topaz-electrical-us' ||
            provider.providerKey === 'topaz-electrical-ca' ||
            provider.providerKey === 'discovery-na-electrical'
        ).providerKey;
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
