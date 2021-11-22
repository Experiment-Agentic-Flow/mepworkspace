import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  Catalog,
  ContentProvider,
  EstimateLineItem,
  WbsNodeExtended,
} from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, FilterOptions, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ToolbarOptions } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, combineLatest, EMPTY, Observable, Subject } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-takeoff-replace-item',
  templateUrl: './takeoff-audit-trail-item-replace.component.html',
  styleUrls: ['./takeoff-audit-trail-item-replace.component.scss'],
})
export class TakeoffReplaceItemComponent implements OnInit {
  @Input() isOpen = false;
  @Input() replaceItem: EstimateLineItem;
  @Input() hasGraphicalTakeoff: boolean;
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() closeReplaceItemSlider = new EventEmitter();
  @Output() replicationSuccess = new EventEmitter();

  itemsDataSource: DataSource;
  selectedCustomItems: EstimateLineItem[] = [];
  private activeToolbarItemSubject = new BehaviorSubject(ToolbarOptions.Search);
  activeToolbarItem$ = this.activeToolbarItemSubject.asObservable();
  contentSearchOptions = new ContentSearchOptions();
  isSpinnerVisible = false;
  private readonly unsubscribe$ = new Subject<void>();
  private enableReplaceItemButton = new BehaviorSubject<boolean>(false);
  isReplaceItemButtonEnabled$ = this.enableReplaceItemButton.asObservable();
  isFeatureProWbsEnabled: boolean;
  showBusy = false;

  constructor(
    private stateService: StateService,
    private estimateItemService: EstimateLineItemService,
    private cd: ChangeDetectorRef,
    private translocoService: TranslocoService,
    private toastService: ToastService
  ) {
    this.configureSearchProviders();
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([selectedEstimateId, accessToken]) => {
        const filter: FilterOptions = {
          estimateId: selectedEstimateId,
          catalog: Catalog.Custom,
        };
        const requestOptions: RequestOptions = {
          authorizationToken: accessToken,
          filterOptions: filter,
        };
        this.itemsDataSource = this.estimateItemService.getDataSourceConfiguration(
          this.itemsDataSource,
          requestOptions
        );
      });
  }

  ngOnInit(): void {}

  get toolbarOptions() {
    return ToolbarOptions;
  }

  clickOnOutsideOfSliderPanel(event: MouseEvent) {
    if (event.currentTarget === event.target) {
      this.onClose();
    }
  }

  onClose() {
    this.closeReplaceItemSlider.emit();
    this.closePanel();
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.selectedItem$.subscribe((selectedItem: { data: any }) => {
      const selecteItemData = selectedItem.data;
      if (selecteItemData == null) {
        this.enableReplaceItemButton.next(false);
        return;
      }
      this.enableReplaceItemButton.next(true);
    });
  }

  onCustomItemSelectionChanged(selectedItems: EstimateLineItem[]) {
    this.selectedCustomItems = selectedItems;
    this.enableReplaceItemButton.next(true);
  }

  onTakeoffToolbarItemClick(toolbarItem: ToolbarOptions) {
    this.activeToolbarItemSubject.next(toolbarItem);
    this.selectedCustomItems = [];
    this.enableReplaceItemButton.next(false);
  }

  onReplaceItemClicked() {
    this.showBusy = true;

    this.estimateItemService.duplicateEstimateLineItem(this.replaceItem).subscribe(
      () => {
        this.toastService.success(
          this.translocoService.translate('estimateTakeoff.duplicateItem.successDuplicate', {
            itemDescription: this.replaceItem.itemDescription,
          })
        );
        this.closePanel();
        this.replicationSuccess.emit();
      },
      () => {
        this.showBusy = false;
        this.toastService.error(
          this.translocoService.translate('estimateTakeoff.duplicateItem.failureDuplicate', {
            itemDescription: this.replaceItem.itemDescription,
          })
        );
        this.cd.markForCheck();
      }
    );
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
              contentProviders = this.stateService.favoritesContentProviders$;
              break;
            case ToolbarOptions.Search:
              contentProviders = this.stateService.contentProviders$;
              break;
          }

          return contentProviders;
        })
      )
      .subscribe((providers) => {
        this.contentSearchOptions.providers = providers.map((provider) => provider.contentSearchConfig);
        this.contentSearchOptions.actions.addSearchItem.isVisible = false;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
