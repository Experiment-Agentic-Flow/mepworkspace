import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { takeWhile, map, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { ContentProviderFacade, ContentSearchFacade, loadFilterSubCategoriesSuccess } from '@hcworkspace/shared/content-search/data-access';
import { ISearchFilterPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { Observable, combineLatest } from 'rxjs';

@Component({
  selector: 'mep-content-search-filter-panel',
  templateUrl: './filter-panel.component.html',
  styleUrls: ['./filter-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FilterPanelComponent extends ContentPanelBase<ISearchFilterPanelComponent> implements OnInit, OnDestroy {
  private isAlive = true;
  isLoadingFilters$: Observable<boolean>;
  constructor(
    private contentProviderFacade: ContentProviderFacade,
    private contentSearchFacade: ContentSearchFacade,
    componentCreatorService: ComponentCreatorService
  ) {
    super(componentCreatorService);

    this.isLoadingFilters$ = this.contentSearchFacade.isLoadingfilters$
      .pipe(
        debounceTime(200)  // Wait half a second before showing spinner
      );

      combineLatest([this.contentSearchFacade.filterCategories$, this.contentSearchFacade.isLoadingfilters$])
      .pipe(
        takeWhile(() => this.isAlive)
      )
      .subscribe(([filterCategories, isLoadingFilters]) => {
              console.log(filterCategories);
              console.log(isLoadingFilters);
                if (!isLoadingFilters && filterCategories?.length === 0) {
                  contentSearchFacade.loadFilterCategories();
                }
            }
      );



  }

  get contentComponentKey(): ContentPanelComponentKey {
    return ContentPanelComponentKey.searchFilter;
  }

  ngOnInit() {
    this.contentProviderFacade.selectedContentProvider$
      .pipe(
        takeWhile(() => this.isAlive),
        map(provider => provider.id)
      )
      .subscribe(providerId => {
        this.loadComponent(providerId);
      });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  bindComponentInputs = (component: ISearchFilterPanelComponent) => {

    combineLatest([this.contentSearchFacade.filterCategories$, this.contentSearchFacade.selectedFilterCategories$])
      .pipe(
        takeWhile(() => this.isAlive)
      )
      .subscribe(([filterCategories, selectedFilterCategories]) => {
        component.selectedFilterIds = selectedFilterCategories.map(filter => filter.id);
        component.filters = filterCategories;
      });
  };

  bindComponentOutputs(component: ISearchFilterPanelComponent) {
    component.itemExpanded.pipe(takeWhile(() => this.isAlive)).subscribe(filterId => {
      this.contentSearchFacade.updateSelectedFilters([filterId]);
    });

    component.itemCollapsed.pipe(takeWhile(() => this.isAlive)).subscribe(filterId => {
      const index = component.selectedFilterIds.indexOf(filterId);
      const selectedIds = component.selectedFilterIds.slice(0, index);
      this.contentSearchFacade.updateSelectedFilters(selectedIds);
    });

    component.selectionChanged.pipe(takeWhile(() => this.isAlive)).subscribe(selectedIds => {
      this.contentSearchFacade.updateSelectedFilters(selectedIds);
    });
  }
}
