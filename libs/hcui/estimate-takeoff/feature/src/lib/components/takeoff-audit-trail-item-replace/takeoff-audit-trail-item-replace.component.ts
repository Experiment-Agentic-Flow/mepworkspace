import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Catalog, ContentProvider, EstimateLineItem, EstimateLineItemCreationConfig } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, FilterOptions, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ToolbarOptions } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, combineLatest, EMPTY, Observable } from 'rxjs';
import { switchMap, takeWhile, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-takeoff-audit-trail-item-replace',
  templateUrl: './takeoff-audit-trail-item-replace.component.html',
  styleUrls: ['./takeoff-audit-trail-item-replace.component.scss'],
})
export class TakeoffAuditTrailItemReplaceComponent implements OnInit {
  isAlive = true;
  itemsDataSource: DataSource;
  selectedCustomItems: EstimateLineItem[] = [];
  private activeToolbarItemSubject = new BehaviorSubject(ToolbarOptions.Search);
  activeToolbarItem$ = this.activeToolbarItemSubject.asObservable();
  contentSearchOptions = new ContentSearchOptions();
  FAVORITES_PROVIDER_KEY = 'favorites';
  isSpinnerVisible = false;

  @Input() isOpen = false;
  @Input() replaceItem: EstimateLineItem;
  @Input() hasGraphicalTakeoff: boolean;
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() closeAuditTrailItemReplace = new EventEmitter();

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private estimateItemService: EstimateLineItemService,
    private toastService: ToastService
  ) { 
      this.configureSearchProviders();
      combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
        .pipe(takeWhile(() => this.isAlive))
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

  onCloseAuditTrailItemReplace() {
    this.closeAuditTrailItemReplace.emit();
    this.closePanel();
  }

  clickOnOutsideOfSliderPanel(event: MouseEvent) {
    if (event.currentTarget === event.target) {
      this.onCloseAuditTrailItemReplace();
    }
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

  get toolbarOptions() {
    return ToolbarOptions;
  }

  onCustomItemSelectionChanged(selectedItems: EstimateLineItem[]) {
    this.selectedCustomItems = selectedItems;
  }

  onTakeoffToolbarItemClick(toolbarItem: ToolbarOptions) {
    this.activeToolbarItemSubject.next(toolbarItem);
    this.selectedCustomItems = [];
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
