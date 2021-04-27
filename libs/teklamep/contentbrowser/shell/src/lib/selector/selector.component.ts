/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { FilterCategory } from '../../../../../../shared/content-search/ui/src/lib/interfaces/filter-category';
import { combineLatest } from 'rxjs';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { select, Store } from '@ngrx/store';

@Component({
  selector: 'mep-selector',
  templateUrl: './selector.component.html',
  styleUrls: ['./selector.component.scss'],
})
export class SelectorComponent implements OnInit {
  filterCategories: FilterCategory[] = [];
  selectedFilterIds: string[] = [];
  breadCrumbs: Breadcrumb[] = [{ name: 'test' }, { name: 'test' }];
  mockedFilterCategories: FilterCategory[] = [
    {
      filterKey: 'manufacturers',
      filterHeading: 'Manufacturer',
      filterValue: 'manufacturers',
      hasChildren: false,
      id: 'manufacturer_id',
    },
    {
      filterKey: 'categories',
      filterHeading: 'Category',
      filterValue: 'categories',
      hasChildren: true,
      id: 'category_id',
      children: [
        {
          filterKey: 'electrical',
          filterHeading: 'Electrical',
          filterValue: 'electrical',
          hasChildren: true,
          id: 'electrical_id',
        },
        {
          filterKey: 'heating_cooling',
          filterHeading: 'Heating & cooling',
          filterValue: 'heating_cooling',
          hasChildren: false,
          id: 'heating_cooling_id',
        },
      ],
    },
  ];
  mockedChildrenCategories: FilterCategory[] = [
    {
      filterKey: 'electricalchild1',
      filterHeading: 'ElectricalChild1',
      filterValue: 'electricalChild1',
      hasChildren: false,
      id: 'electrical_child_1_id',
    },
    {
      filterKey: 'electricalchild2',
      filterHeading: 'ElectricalChild2',
      filterValue: 'electricalChild2',
      hasChildren: false,
      id: 'electrical_child_2_id',
    },
  ];

  constructor(
    private readonly contentBrowserFacade: ContentBrowserFacade,
    private readonly errorStore: Store<fromSharedState.ErrorState>
  ) {
    combineLatest([
      this.contentBrowserFacade.filterCategories$,
      this.contentBrowserFacade.selectedFilterCategories$,
    ]).subscribe(([filterCategories, selectedFilterCategories]) => {
      this.selectedFilterIds = selectedFilterCategories.map((filter) => filter?.id);
      this.filterCategories = filterCategories;
      this.breadCrumbs = selectedFilterCategories.map((filter) => ({ name: filter?.filterHeading }));
    });
    this.contentBrowserFacade.updateFiltersCategories(this.mockedFilterCategories);
  }

  ngOnInit(): void {
    this.setError();
  }

  itemExpanded(event: any) {
    this.contentBrowserFacade.updateSelectedFilters([event]);
  }
  itemCollapsed(event: any) {
    const index = this.selectedFilterIds.indexOf(event);
    const selectedIds = this.selectedFilterIds.slice(0, index);
    this.contentBrowserFacade.updateSelectedFilters(selectedIds);
  }
  selectionChanged(event: any) {
    this.contentBrowserFacade.updateSelectedFilters(event);
    this.contentBrowserFacade.updateFiltersCategories(this.mockedChildrenCategories);
  }

  selectionIndexChanged(index: number) {
    const selectedIds = this.selectedFilterIds.slice(0, index);
    this.contentBrowserFacade.updateSelectedFilters(selectedIds);
  }

  /**
   * Sets error
   */
  private setError() {
    this.errorStore.pipe(select(fromSharedState.getError)).subscribe((error) => {
      if (error) {
        this.disableUiInteractions();
      }
    });
  }

  disableUiInteractions() {
    //in the future it will be added the loading screens and the logic will be added then
  }
}
