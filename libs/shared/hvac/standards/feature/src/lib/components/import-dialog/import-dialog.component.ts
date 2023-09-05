import { Component, Input, ViewChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';



@Component({
  selector: 'mep-import-dialog',
  templateUrl: './import-dialog.component.html',
  styleUrls: ['./import-dialog.component.scss'],
})
export class ImportDialogComponent {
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
