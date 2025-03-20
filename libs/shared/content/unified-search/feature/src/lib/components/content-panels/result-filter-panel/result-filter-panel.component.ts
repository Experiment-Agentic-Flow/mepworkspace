import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { map, takeUntil } from 'rxjs/operators';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import {
  ResultFilterCategory,
  ResultFilterFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { IResultFilterPanelComponent } from '@hcworkspace/shared/content/unified-search/ui';
import { combineLatest, Subject } from 'rxjs';

@Component({
  selector: 'mep-content-search-result-filter-panel',
  templateUrl: './result-filter-panel.component.html',
  styleUrls: ['./result-filter-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ResultFilterPanelComponent
  extends ContentPanelBase<IResultFilterPanelComponent>
  implements OnInit, OnDestroy
{
  private readonly unsubscribe = new Subject<void>();

  constructor(
    private searchProviderFacade: SearchProviderFacade,
    private resultFilterFacade: ResultFilterFacade,
    componentCreatorService: ComponentCreatorService
  ) {
    super(componentCreatorService);
  }

  get contentComponentKey(): ContentPanelComponentKey {
    return ContentPanelComponentKey.resultFilter;
  }

  ngOnInit() {
    this.searchProviderFacade.selectedSearchProvider$
      .pipe(
        takeUntil(this.unsubscribe),
        map((provider) => provider.id)
      )
      .subscribe((providerId) => {
        this.loadComponent(providerId);
      });

    this.resultFilterFacade.loadResultFilters();
  }

  bindComponentInputs = (component: IResultFilterPanelComponent) => {
    combineLatest([this.resultFilterFacade.filterCategories$, this.resultFilterFacade.selectedFilterCategories$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([filterCategories, selectFilterCategories]) => {
        component.filterCategories = filterCategories.map((filterCategory) => ({
          filterKey: filterCategory.filterKey,
          filterTitle: filterCategory.filterTitle,
          filterItems: filterCategory.filterItems.map((filterItem) =>
            this.setFilterItems(selectFilterCategories, filterCategory.filterTitle, filterItem)
          ),
        }));
      });

    this.resultFilterFacade.isResultFiltersLoading$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((isResultFiltersLoading) => (component.isLoading = isResultFiltersLoading));
  };

  bindComponentOutputs = (component: IResultFilterPanelComponent) => {
    component.resultFiltersApplied.subscribe((filterCategories) => {
      this.resultFilterFacade.resultFiltersApplied(
        filterCategories.map((filterCategory) => ({
          filterKey: filterCategory.filterKey,
          filterTitle: filterCategory.filterTitle,
          filterItems: filterCategory.filterItems.map((filterItem) => filterItem.description),
        }))
      );
    });

    component.close.subscribe(() => {
      this.resultFilterFacade.closeResultFilterPanel();
    });
  };

  componentBeforeInit() {}

  private setFilterItems(selectFilterCategories: ResultFilterCategory[], filterTitle: string, filterItem: string) {
    const selectedFilter = selectFilterCategories.find((selectedFilter) => selectedFilter.filterTitle === filterTitle);
    if (!selectedFilter) {
      return { description: filterItem, isSelected: false };
    }
    return { description: filterItem, isSelected: selectedFilter.filterItems.includes(filterItem) };
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
