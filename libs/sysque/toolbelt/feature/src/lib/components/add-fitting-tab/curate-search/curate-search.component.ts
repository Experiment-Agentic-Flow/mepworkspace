import { Component, Inject, OnInit } from '@angular/core';
import { CurateSearchVm } from '../../../models/curate-search-vm';

import { Observable, Subscription } from 'rxjs';
import { CURATE_SEARCH_FACADE_TOKEN, ICurateSearchFacade } from '@hcworkspace/sysque/toolbelt/data-access';
@Component({
  selector: 'hcworkspace-curate-search',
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
  constructor( @Inject(CURATE_SEARCH_FACADE_TOKEN)private curateSearchFacade: ICurateSearchFacade) {
  }

  ngOnInit(): void {

    this.curateSearchOptions$ = this.curateSearchFacade.getCreateSearchOptions(); 
    this.curateSearchOptionsSub = this.curateSearchOptions$.subscribe((data) => {
      this.groups = data.groups;
      this.installTypes = data.installTypes;
      this.manufacturers = data.manufacturers;
      this.productTypes = data.productTypes;
      this.subProductTypes = data.subProductTypes;
      this.materialTypes = data.materialTypes;
    });
  }

  onValueChanged(e: any, collection: any[], d: string) {
    console.log(e);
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
    this.curateSearchFacade.notifySearchFor(this.curateSearchVm, true, 0);
    localStorage.setItem('selectorForResult', 'curateSearch');

  }

  setSearchButtonVisibility() {
    console.log(this.curateSearchVm);
    console.log(Object.keys(this.curateSearchVm));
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
