import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblySearchItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';

@Component({
  selector: 'mep-assembly-takeoff-item-search',
  templateUrl: './assembly-takeoff-item-search.component.html',
  styleUrls: ['./assembly-takeoff-item-search.component.scss'],
})
export class AssemblyTakeoffItemSearchComponent implements OnInit, OnDestroy {
  selectedCustomItems: EstimateLineItem[] = [];
  isAlive = true;
  FAVORITES_PROVIDER_KEY = 'favorites';
  isSpinnerVisible = false;
  unsubscribe$ = new Subject();

  @Output() closeAssemblyItemSearch = new EventEmitter();

  private activeToolbarItemSubject = new BehaviorSubject(ToolbarOptions.Search);
  activeToolbarItem$ = this.activeToolbarItemSubject.asObservable();
  shouldDeselectRow = new BehaviorSubject(false);
  libraryContentSearchOptions = new ContentSearchOptions();
  favoritesContentSearchOptions = new ContentSearchOptions();

  get toolbarOptions() {
    return ToolbarOptions;
  }

  constructor(
    private assemblySearchItemsFacade: AssemblySearchItemsFacade,
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private translocoService: TranslocoService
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
      //this.addAssemblyItem.emit(e.data[0] as EstimateLineItem);
      const content = e.data[0] as any;
      const catalog = e.providerKey;  //TODO: is this the catalog?
      this.assemblySearchItemsFacade.assemblyLibraryItemAdded(content.id, catalog);
    });
  }

  onFavoritesContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemsAdded$.pipe(takeUntil(this.unsubscribe$)).subscribe((e) => {    
      //this.addAssemblyItem.emit(e.data[0] as EstimateLineItem);
      const content = e.data[0] as any;
      const catalog = e.providerKey;  //TODO: is this the catalog?
      this.assemblySearchItemsFacade.assemblyFavoriteItemAdded(content.id, catalog);
    });
  }

  addCustomItemToAssembly() { 
    if (this.selectedCustomItems.length) {
      this.assemblySearchItemsFacade.assemblyCustomItemAdded(<any>this.selectedCustomItems[0] as AssemblyContentItem);
    }
  }
  onCustomItemSelectionChanged(selectedItems: EstimateLineItem[]) {
    this.selectedCustomItems = selectedItems;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
