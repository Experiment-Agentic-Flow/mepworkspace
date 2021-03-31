/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { FilterCategory } from 'libs/shared/content-search/ui/src/lib/interfaces/filter-category';
import { combineLatest } from 'rxjs';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { ContentSearchFacade } from '../+state/content-search.facade';
import { SearchProviderFacade } from '../+state/search-provider.facade';

@Component({
  selector: 'mep-selector',
  templateUrl: './selector.component.html',
  styleUrls: ['./selector.component.scss'],
})
export class SelectorComponent implements OnInit {
  filterCategories: FilterCategory[] = [];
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
          hasChildren: false,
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
  selectedFilterIds: string[] = [];

  constructor(private contentBrowserFacade: ContentBrowserFacade) {
    combineLatest([
      this.contentBrowserFacade.filterCategories$,
      this.contentBrowserFacade.selectedFilterCategories$,
    ]).subscribe(([filterCategories, selectedFilterCategories]) => {
      this.selectedFilterIds = selectedFilterCategories.map((filter) => filter?.id);
      this.filterCategories = this.mockedFilterCategories;
    });
  }

  ngOnInit(): void {}

  itemExpanded(event: any) {
    this.contentBrowserFacade.updateSelectedFilters([event]);
    console.log(event);
  }
  itemCollapsed(event: any) {
    const index = this.selectedFilterIds.indexOf(event);
    const selectedIds = this.selectedFilterIds.slice(0, index);
    this.contentBrowserFacade.updateSelectedFilters(selectedIds);
    console.log(event);
  }
  selectionChanged(event: any) {
    this.contentBrowserFacade.updateSelectedFilters(event);
    console.log(event);
  }
}
