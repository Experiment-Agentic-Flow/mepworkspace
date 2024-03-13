import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';

@Component({
  selector: 'mep-assembly-item-search',
  templateUrl: './assembly-item-search.component.html',
  styleUrls: ['./assembly-item-search.component.scss'],
  providers: [AssemblyItemsFacade],
})
export class AssemblyItemSearchComponent implements OnInit, OnDestroy {
  @Input() inEditOrLinkingMode = false;
  selectedCustomItems: EstimateLineItem[] = [];
  isAlive = true;
  isSpinnerVisible = false;
  unsubscribe$ = new Subject<void>();
  isSaveEditedAssembliesEnabled: boolean;

  @Output() closeAssemblyItemSearch = new EventEmitter();

  private activeToolbarItemSubject = new BehaviorSubject(ToolbarOptions.Search);
  activeToolbarItem$ = this.activeToolbarItemSubject.asObservable();
  shouldDeselectRow = new BehaviorSubject(false);
  libraryContentSearchOptions = new ContentSearchOptions();
  favoritesContentSearchOptions = new ContentSearchOptions();
  isFavoritesNewUXEnabled: boolean;

  get toolbarOptions() {
    return ToolbarOptions;
  }

  constructor(
    private assemblyItemsFacade: AssemblyItemsFacade,
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private assemblyMapper: AssemblyMapperService
  ) {}

  ngOnInit() {
    this.libraryContentSearchOptions.actions.addSearchItem.text = this.translocoService.translate(
      'assembliesTakeoffFeature.assemblyItemSearch.add'
    );

    this.stateService.librarySearchProviderConfigs$.pipe(takeUntil(this.unsubscribe$)).subscribe((providers) => {
      this.libraryContentSearchOptions.providers = providers;
    });

    this.stateService.favoritesSearchProviderConfigs$.pipe(takeUntil(this.unsubscribe$)).subscribe((providers) => {
      this.favoritesContentSearchOptions.providers = providers;
    });

    this.stateService.featureSaveEditedAssembly$
      .pipe(take(1))
      .subscribe((feature) => (this.isSaveEditedAssembliesEnabled = feature));

    this.stateService.isFavoritesNewUXEnabled$
      .pipe(take(1))
      .subscribe((isEnabled) => (this.isFavoritesNewUXEnabled = isEnabled));
  }

  onCloseAssemblyItemSearch() {
    this.closeAssemblyItemSearch.emit();
  }

  onTakeoffToolbarItemClick(toolbarItem: ToolbarOptions) {
    this.activeToolbarItemSubject.next(toolbarItem);
    this.selectedCustomItems = [];
  }

  clickOnOutsideOfSliderPanel(event: MouseEvent) {
    if (event.currentTarget === event.target) {
      this.onCloseAssemblyItemSearch();
    }
  }

  onLibraryContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemsAdded$.pipe(takeUntil(this.unsubscribe$)).subscribe((e) => {
      this.isSpinnerVisible = true;
      const content = e.data[0] as any;
      const catalog = e.providerKey;
      this.assemblyItemsFacade.libraryItemAdded(content.id, catalog, this.inEditOrLinkingMode);
      this.toastService.success(
        this.translocoService.translate('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
      );

      options.api.clearSelectedResults();
      this.isSpinnerVisible = false;
    });
  }

  onFavoritesContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemsAdded$.pipe(takeUntil(this.unsubscribe$)).subscribe((e) => {
      this.isSpinnerVisible = true;
      const content = e.data[0] as any;
      const itemId = this.isFavoritesNewUXEnabled ? content?.sourceIdentifier : content?.sourceId; // Not source.id, source.sourceId is the id of the item the favorite references
      const catalog = content?.source; // The catalog of the favorite item
      this.assemblyItemsFacade.favoriteItemAdded(itemId, catalog, this.inEditOrLinkingMode);
      this.toastService.success(
        this.translocoService.translate('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
      );

      options.api.clearSelectedResults();
      this.isSpinnerVisible = false;
    });
  }

  addCustomItemToAssembly() {
    if (this.selectedCustomItems.length) {
      const assemblyCustomItem = this.assemblyMapper.mapLineItemToAssemblyItem(this.selectedCustomItems[0]);
      this.assemblyItemsFacade.customItemAdded(assemblyCustomItem, this.inEditOrLinkingMode);
    }
    this.toastService.success(
      this.translocoService.translate('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
    );
    this.shouldDeselectRow.next(true);
  }

  onCustomItemSelectionChanged(selectedItems: EstimateLineItem[]) {
    this.selectedCustomItems = selectedItems;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
