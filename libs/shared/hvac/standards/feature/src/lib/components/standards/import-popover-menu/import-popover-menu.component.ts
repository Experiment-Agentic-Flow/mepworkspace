import { HttpClient } from '@angular/common/http';
import { Component, Input, ViewChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';



@Component({
  selector: 'mep-import-popover-menu',
  templateUrl: './import-popover-menu.component.html',
  styleUrls: ['./import-popover-menu.component.scss'],
})
export class ImportStandardsPopoverComponent {
  @ViewChild(DxTreeViewComponent, { static: false }) treeView;
  @Input() data:any;
  @Input() dataStandards:any;


  treeBoxValue: string[];


  
  constructor() {
    this.treeBoxValue = [''];
  }

  onDropDownBoxValueChanged(e) {
    this.updateSelection(this.treeView && this.treeView.instance);
  }

  onTreeViewReady(e) {
    this.updateSelection(e.component);
  }

  updateSelection(treeView) {
    if (!treeView) return;

    if (!this.treeBoxValue) {
      treeView.unselectAll();
    }

    if (this.treeBoxValue) {
      this.treeBoxValue.forEach(((value) => {
        treeView.selectItem(value);
      }));
    }
  }

  onTreeViewSelectionChanged(e) {
    this.treeBoxValue = e.component.getSelectedNodeKeys();
  }
}
