/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnInit } from '@angular/core';
import { CurateSearchVm } from '../../../models/curate-search-vm';
import { Observable, Subscription } from 'rxjs';
import { CURATE_SEARCH_FACADE_TOKEN ,ICurateSearchFacade} from '../../../../../../../toolbelt/data-access/src/lib/domain/facades-models/curate-search-facade-interface';

@Component({
  selector: 'sysque-curate-search',
  templateUrl: './curate-search.component.html',
  styleUrls: ['./curate-search.component.scss'],
})
export class CurateSearchComponent implements OnInit {
  curateSearchVm: CurateSearchVm = new CurateSearchVm();;
  curateSearchOptions$: Observable<any>;
  curateSearchOptionsSub: Subscription;
  groups = [];
  installTypes = [];
  manufacturers = [];
  productTypes = [];
  subProductTypes = [];
  materialTypes = [];
  isSearchButtonDisabled: boolean = true;
  showClearButton = true;
  decodedImage: string | ArrayBuffer | null = null;

  constructor( @Inject(CURATE_SEARCH_FACADE_TOKEN)public curateSearchFacade: ICurateSearchFacade) { }

  ngOnInit(): void {
    this.curateSearchOptions$ = this.curateSearchFacade.getCreateSearchOptions(); 
    this.curateSearchOptionsSub = this.curateSearchOptions$.subscribe((data) => {
      this.groups = data.groups.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
      this.installTypes = data.installTypes.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
      this.manufacturers = data.manufacturers.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
      this.productTypes = data.productTypes.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
      this.subProductTypes = data.subProductTypes.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
      this.materialTypes = data.materialTypes.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
    });
  }

  onValueChanged(e: any, collection: any[], d: string) {
    if (!e.value) {
      this.curateSearchVm[d] = null;
      this.setSearchButtonVisibility();
      return;
    }
    var item =  collection.find(x => e.value === x.name)
    if(item.hasOwnProperty('id')) {
      this.curateSearchVm[d] =  item.id;
    }

    if(item.hasOwnProperty('ids')) {
      this.curateSearchVm[d] =  item.ids;
    }

    this.setSearchButtonVisibility();
  }

  onUpdateSearchValue(e: any) {
    this.curateSearchVm.searchWords = e;
    this.setSearchButtonVisibility();
  }

  onSearchClick() {
    this.curateSearchFacade.notifySearchFor(this.curateSearchVm, 0);
  }

  setSearchButtonVisibility() {
    const check =
      Object.keys(this.curateSearchVm).filter((k) => 
        k !== 'recordCount' &&
          k !== 'startRecordIndex' &&
          k !== 'discontinued' &&
          this.curateSearchVm[k] &&
          this.curateSearchVm[k] &&
          this.curateSearchVm[k] !== ''
      ).length > 0;

    if (check) {
      this.isSearchButtonDisabled = false;
    } else {
      this.isSearchButtonDisabled = true;
    }
  }
}
