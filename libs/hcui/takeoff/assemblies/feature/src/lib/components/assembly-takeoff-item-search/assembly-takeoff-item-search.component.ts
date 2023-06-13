import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, Subject } from 'rxjs';
import { takeUntil, takeWhile } from 'rxjs/operators';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service'
import cloneDeep from 'lodash/cloneDeep';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-takeoff-assembly-item-search',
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
  @Output() addAssemblyItem = new EventEmitter<EstimateLineItem>();

  private activeToolbarItemSubject = new BehaviorSubject(ToolbarOptions.Search);
  activeToolbarItem$ = this.activeToolbarItemSubject.asObservable();
  shouldDeselectRow = new BehaviorSubject(false);
  libraryContentSearchOptions = new ContentSearchOptions();
  favoritesContentSearchOptions = new ContentSearchOptions();

  constructor(
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private translocoService: TranslocoService,
  ) {}

  ngOnInit() {
    this.libraryContentSearchOptions.actions.addSearchItem.text = this.translocoService.translate(
      'assembliesTakeoffFeature.assemblyItemSearch.add'
    );

    this.stateService.librarySearchProviderConfigs$.pipe(takeUntil(this.unsubscribe$)).subscribe((providers) => {
      this.libraryContentSearchOptions.providers = providers;
    });

    this.stateService.favoritesContentProviders$.pipe(takeUntil(this.unsubscribe$)).subscribe((providers) => {
      this.favoritesContentSearchOptions.providers =  providers.map((provider) => provider.contentSearchConfig);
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

  getContentProvider(providerKey: string, data: any, contentProviders: ContentProvider[]): ContentProvider {
    if (providerKey === this.FAVORITES_PROVIDER_KEY) {
      return contentProviders.find((provider) => provider.providerKey === data.source);
    } else {
      return contentProviders.find((provider) => provider.providerKey === providerKey);
    }
  }

  onLibraryContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemsAdded$.subscribe((e) => {     
    });
  }

  onFavoritesContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemsAdded$.subscribe((e) => {     
    });
  }

  get toolbarOptions() {
    return ToolbarOptions;
  }

  onCustomItemSelectionChanged(selectedItems: EstimateLineItem[]) {
    this.selectedCustomItems = selectedItems;
  }
  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}