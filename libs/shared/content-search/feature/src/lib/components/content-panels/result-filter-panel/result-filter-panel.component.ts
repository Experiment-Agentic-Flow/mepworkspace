import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { map, takeUntil } from 'rxjs/operators';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import {
  ResultFilterCategory,
  ResultFilterFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content-search/data-access';
import { IResultFilterPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-content-search-result-filter-panel',
  templateUrl: './result-filter-panel.component.html',
  styleUrls: ['./result-filter-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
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
    this.resultFilterFacade.filterCategories$.pipe(takeUntil(this.unsubscribe)).subscribe(
      (filterCategories) =>
        (component.filterCategories = filterCategories.map((filterCategory) => ({
          filterKey: filterCategory.filterKey,
          filterTitle: filterCategory.filterTitle,
          filterItems: filterCategory.filterItems.map((filterItem) => ({ description: filterItem, isSelected: false })),
        })))
    );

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

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
