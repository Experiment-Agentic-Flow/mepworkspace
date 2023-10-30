import { Component, Input } from '@angular/core';
import { CurateSearchVm } from '../../../models/curate-search-vm';
import { SelectionVm } from '../../../models/selection-vm';
import { showAddFittingResultPanelAction } from '../../../+state/toolbelt.actions';
import { Store } from '@ngrx/store';

@Component({
  selector: 'hcworkspace-curate-search',
  templateUrl: './curate-search.component.html',
  styleUrls: ['./curate-search.component.scss'],
})
export class CurateSearchComponent {
  curateSearchVm: CurateSearchVm;

  isSearchButtonDisabled: boolean = true;
  showClearButton = true;

  constructor(private store: Store) {
   this.curateSearchVm = new CurateSearchVm();
  }

  onValueChanged(e: any, d: SelectionVm) {
    d.selectedItem = e.value;
    this.setSearchButtonVisibility();
  }



  onUpdateSearchValue(e: any) {
    this.curateSearchVm.searchValue = e;
    this.setSearchButtonVisibility()
  }

  onSearchClick() {
    console.log(this.curateSearchVm);
    this.store.dispatch(showAddFittingResultPanelAction({mode: true}))
  }

  setSearchButtonVisibility() {
    this.isSearchButtonDisabled =
      this.curateSearchVm.selectionsVm.filter((x) => x.selectedItem != null).length == 0 &&
      (this.curateSearchVm.searchValue == null || this.curateSearchVm.searchValue == '');
  }
}
