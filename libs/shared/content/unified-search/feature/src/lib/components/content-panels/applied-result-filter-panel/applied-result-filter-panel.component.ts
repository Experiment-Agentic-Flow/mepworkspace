import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import {
  ResultFilterCategory,
  ResultFilterFacade,
  SearchFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { AppliedResultFilter, IAppliedResultFilterPanelComponent } from '@hcworkspace/shared/content/unified-search/ui';
import { Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelBase } from '../content-panel-base.component';
import { ContentPanelComponentKey } from '../content-panel-component-keys';

@Component({
  selector: 'mep-content-search-applied-result-filter-panel',
  templateUrl: './applied-result-filter-panel.component.html',
  styleUrls: ['./applied-result-filter-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class AppliedResultFilterPanelComponent
  extends ContentPanelBase<IAppliedResultFilterPanelComponent>
  implements OnInit, OnDestroy
{
  private readonly unsubscribe = new Subject<void>();

  constructor(
    private searchProviderFacade: SearchProviderFacade,
    private resultFilterFacade: ResultFilterFacade,
    private searchFacade: SearchFacade,
    componentCreatorService: ComponentCreatorService
  ) {
    super(componentCreatorService);
  }

  get contentComponentKey(): ContentPanelComponentKey {
    return ContentPanelComponentKey.appliedResultFilter;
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
  }

  bindComponentInputs = (component: IAppliedResultFilterPanelComponent) => {
    this.resultFilterFacade.selectedFilterCategories$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedFilterCategories) => {
        this.appliedFilters(selectedFilterCategories, component);
      });

    this.searchFacade.totalResultsCount$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((totalResultsCount) => (component.resultsTotalCount = totalResultsCount));
  };

  bindComponentOutputs(component: IAppliedResultFilterPanelComponent) {
    component.filterSelected.pipe(takeUntil(this.unsubscribe)).subscribe((id) => {
      const selectedFilter = component.appliedResultFilters.find(
        (appliedResultFilters) => appliedResultFilters.id == id
      );
      this.resultFilterFacade.clearSelectedFilter(selectedFilter.filterText);
    });

    this.resultFilterFacade.selectedFilterCategories$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedFilterCategories) => {
        this.appliedFilters(selectedFilterCategories, component);
      });

    component.clearAllFilters.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.resultFilterFacade.clearFiltersApplied();
    });
  }

  private appliedFilters(
    selectedFilterCategories: ResultFilterCategory[],
    component: IAppliedResultFilterPanelComponent
  ) {
    const appliedResultFilters: Array<AppliedResultFilter> = [];

    let index = 0;
    selectedFilterCategories.forEach((selectedFilterCategory) => {
      const filters = selectedFilterCategory.filterItems.map(
        (filterItem) =>
          ({
            id: `${++index}`,
            filterKey: selectedFilterCategory.filterKey,
            filterText: filterItem,
          }) as AppliedResultFilter
      );
      appliedResultFilters.push(...filters);
    });

    component.appliedResultFilters = appliedResultFilters.sort((filter1, filter2) =>
      filter1.filterText.localeCompare(filter2.filterText)
    );
  }

  componentBeforeInit() {}

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
