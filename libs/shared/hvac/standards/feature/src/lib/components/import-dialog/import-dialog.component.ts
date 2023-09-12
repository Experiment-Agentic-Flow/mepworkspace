import { Component, Input, ViewChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';



@Component({
  selector: 'mep-import-dialog',
  templateUrl: './import-dialog.component.html',
  styleUrls: ['./import-dialog.component.scss'],
})
export class ImportDialogComponent {
  @ViewChild(DxTreeViewComponent, { static: false }) treeView;
  @Input() importData: any;

  treeBoxValue: string[];
  tooltipContent: string;
  target: any;
  isVisible: boolean = false;

  constructor() {
    this.treeBoxValue = [];
  }

  onDropDownBoxValueChanged(e) {
    this.updateSelection(this.treeView && this.treeView.instance);
  }

  onTreeViewReady(e) {

    this.updateSelection(e.component);
    let elements = e.component.element().querySelectorAll(".dx-treeview-item");
    let that = this;
    elements.forEach((el, index) => {
      el.addEventListener("mouseenter", event => {
        that.tooltipContent = e.component.getDataSource().items()[index].name;
        that.target = event.target;
        that.isVisible = true;
      });
    });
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