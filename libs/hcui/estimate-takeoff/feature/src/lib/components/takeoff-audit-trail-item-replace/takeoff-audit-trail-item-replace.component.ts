import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import {
  Catalog,
  ContentProvider,
  EstimateLineItem,
} from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade, FilterOptions, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ToolbarOptions } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, combineLatest, EMPTY, Observable, Subject } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffContentService } from '../../services/takeoff-content.service';

@Component({
  selector: 'mep-takeoff-replace-item',
  templateUrl: './takeoff-audit-trail-item-replace.component.html',
  styleUrls: ['./takeoff-audit-trail-item-replace.component.scss'],
})
export class TakeoffReplaceItemComponent implements OnInit, OnDestroy {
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
  private spinnerSubject = new BehaviorSubject<boolean>(false);
  isSpinnerVisible$ = this.spinnerSubject.asObservable();

  constructor(
    private stateService: StateService,
    private estimateItemService: EstimateLineItemService,    
    private contentService: TakeoffContentService,
    private estimateTakeoffFacade: EstimateTakeoffFacade ) {
    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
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
    options.api.events.selectedItem$.subscribe((selectedItemEvent) => {
      if (selectedItemEvent.data == null) {
        this.estimateTakeoffFacade.setSelectedLineItem(null);
        this.enableReplaceItemButton.next(false);
        return;
      }
      this.spinnerSubject.next(true);
      this.contentService.prepareContentForTakeoff(selectedItemEvent.data.id, selectedItemEvent.providerKey);
      this.enableReplaceItemButton.next(true);
    });
  }

  onCustomItemSelectionChanged(selectedItems: EstimateLineItem[]) {
    this.selectedCustomItems = selectedItems;
    this.estimateTakeoffFacade.setSelectedLineItem(selectedItems[0]);
    this.enableReplaceItemButton.next(true);
  }

  onTakeoffToolbarItemClick(toolbarItem: ToolbarOptions) {
    this.activeToolbarItemSubject.next(toolbarItem);
    this.selectedCustomItems = [];
    this.spinnerSubject.next(true);
    this.estimateTakeoffFacade.setSelectedLineItem(null);
    this.enableReplaceItemButton.next(false);
  }

  onReplaceItemClicked() {
    this.isSpinnerVisible = true;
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
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
