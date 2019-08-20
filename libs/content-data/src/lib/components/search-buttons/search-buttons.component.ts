import { Component, OnInit, ViewChild } from '@angular/core';
import { DxButtonComponent, DxFormComponent } from 'devextreme-angular';
import { ContentDataFacade } from '../../+state/content-data.facade';

@Component({
  selector: 'mep-search-buttons',
  templateUrl: './search-buttons.component.html',
  styleUrls: ['./search-buttons.component.scss']
})
export class SearchButtonsComponent implements OnInit {
  @ViewChild("btnSelectItem", { static: true }) btnSelectItem: DxButtonComponent;
  @ViewChild('searchForm', { static: true }) searchForm: DxFormComponent;
  selectedContentId = this.facade.selectedContentId$;

  constructor(private facade: ContentDataFacade) { }

  ngOnInit() {
    this.btnSelectItem.disabled = true;
    this.selectedContentId.subscribe((selectedId:string) => {
      if(selectedId != null && selectedId != undefined){
        this.btnSelectItem.disabled = false;
      }
    }
    )
  }

  onCancel() {
    this.resetForm();
  }

  onSelectItem() {
    this.selectedContentId.subscribe((selectedId: string) => {
      this.facade.onAddNewBDItem(selectedId);
    })
  }

  onCreateJobItem() {
  }

  resetForm() {
    this.searchForm.instance.resetValues();
  }
}
