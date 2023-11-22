import { Component, Input, OnInit } from '@angular/core';
import { CurateSearchVm } from '../../../models/curate-search-vm';
import { SelectionVm } from '../../../models/selection-vm';
import {
  getCurateSearchOptionsAction,
  searchForCurateSearchAction,
  showAddFittingResultPanelAction,
} from '../../../+state/toolbelt.actions';
import { Store } from '@ngrx/store';
import { Observable, Subscription } from 'rxjs';
import { selectCreateSearchOptions } from '../../../+state/tool-belt.selector';
import * as base64js from 'base64-js';
@Component({
  selector: 'hcworkspace-curate-search',
  templateUrl: './curate-search.component.html',
  styleUrls: ['./curate-search.component.scss'],
})
export class CurateSearchComponent implements OnInit {
  curateSearchVm: CurateSearchVm;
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
  constructor(private store: Store) {
    this.curateSearchVm = new CurateSearchVm();
  }

  ngOnInit(): void {
    this.store.dispatch(getCurateSearchOptionsAction());

    this.curateSearchOptions$ = this.store.select(selectCreateSearchOptions);
    this.curateSearchOptionsSub = this.curateSearchOptions$.subscribe((data) => {
      this.groups = data.groups;
      this.installTypes = data.installTypes;
      this.manufacturers = data.manufacturers;
      this.productTypes = data.productTypes;
      this.subProductTypes = data.subProductTypes;
      this.materialTypes = data.materialTypes;
      console.log(this.groups);
      console.log(this.installTypes);
      console.log(this.manufacturers);
      console.log(this.productTypes);
      console.log(this.subProductTypes);
      console.log(this.materialTypes);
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
    console.log('fdsfdsfsd');

    console.log(this.curateSearchVm);

    this.store.dispatch(searchForCurateSearchAction({ query: this.curateSearchVm, resetIndex: true }));
    this.store.dispatch(showAddFittingResultPanelAction({ mode: true }));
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
