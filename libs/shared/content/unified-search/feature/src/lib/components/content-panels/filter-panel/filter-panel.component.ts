import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, Input, OnChanges, SimpleChanges } from '@angular/core';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { SearchProviderFacade, SearchFilterFacade } from '@hcworkspace/shared/content/unified-search/data-access';
import { FilterComponentConfig, ISearchFilterPanelComponent } from '@hcworkspace/shared/content/unified-search/ui';
import { Observable, combineLatest, Subject } from 'rxjs';

@Component({
  selector: 'mep-content-search-filter-panel',
  templateUrl: './filter-panel.component.html',
  styleUrls: ['./filter-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterPanelComponent extends ContentPanelBase<ISearchFilterPanelComponent> implements OnInit, OnDestroy {

  @Input() config: FilterComponentConfig;

  isLoadingFilters$: Observable<boolean>;
  private readonly unsubscribe = new Subject<void>();
  private categorySearchLevel: 'all' | 'leaf' = 'leaf';

  constructor(
    private filterFacade: SearchFilterFacade,
    private searchProviderFacade: SearchProviderFacade,
    componentCreatorService: ComponentCreatorService
  ) {
    super(componentCreatorService);

    this.isLoadingFilters$ = this.filterFacade.isLoadingfilters$.pipe(takeUntil(this.unsubscribe), debounceTime(200));
  }

  get contentComponentKey(): ContentPanelComponentKey {
    return ContentPanelComponentKey.searchFilter;
  }

  ngOnInit() {
    this.searchProviderFacade.selectedSearchProvider$.pipe(takeUntil(this.unsubscribe)).subscribe((provider) => {
      this.categorySearchLevel = provider.searchAdapter.categorySearchLevel;
      this.loadComponent(provider.id);
    });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  bindComponentInputs = (component: ISearchFilterPanelComponent) => {
    combineLatest([this.filterFacade.filterCategories$, this.filterFacade.selectedFilterCategories$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([filterCategories, selectedFilterCategories]) => {
        component.selectedFilterIds = selectedFilterCategories.map((filter) => filter?.id);
        component.filters = filterCategories;
        this.config = component.config;
      });

    component.categorySearchLevel = this.categorySearchLevel;
  };

  bindComponentOutputs(component: ISearchFilterPanelComponent) {
    component.itemExpanded.subscribe((filterId) => {
      this.filterFacade.updateSelectedFilterCategories([filterId]);
    });

    component.itemCollapsed.subscribe((filterId) => {
      const index = component.selectedFilterIds.indexOf(filterId);
      const selectedIds = component.selectedFilterIds.slice(0, index);
      this.filterFacade.updateSelectedFilterCategories(selectedIds);
    });

    component.selectionChanged.subscribe((selectedIds) => {
      this.filterFacade.updateSelectedFilterCategories(selectedIds);
    });
  }

  componentBeforeInit() {}
}
