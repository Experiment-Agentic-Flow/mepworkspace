import { HttpClient } from '@angular/common/http';
import { Component, ViewChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';



@Component({
  selector: 'mep-import-standards-popover',
  templateUrl: './import-standards-popover.component.html',
  styleUrls: ['./import-standards-popover.component.scss'],
})
export class ImportStandardsPopoverComponent {
  @ViewChild(DxTreeViewComponent, { static: false }) treeView;

  treeDataSource :CustomStore;

  treeBoxValue: string[];

  gridDataSource: any;

  gridBoxValue: number[] = [3];

  
  constructor() {
    this.treeDataSource = this.makeAsyncDataSource();
    this.treeBoxValue = [''];
  }


  makeAsyncDataSource() {
    return new CustomStore({
      loadMode: 'raw',
      key: 'ID',
      load() {
         return [
          {
            "ID": 1,
            "name": "Stores"
          },
          {
            "ID": "2",
            "name": "Super Mart of the West"
          }];
      },
    });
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
