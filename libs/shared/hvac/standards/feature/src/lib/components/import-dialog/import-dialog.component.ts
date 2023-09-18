import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';
import { Observable, of } from 'rxjs';



@Component({
  selector: 'mep-import-dialog',
  templateUrl: './import-dialog.component.html',
  styleUrls: ['./import-dialog.component.scss'],
})
export class ImportDialogComponent implements OnInit {
  @ViewChild(DxTreeViewComponent, { static: false }) treeView;
  @Input() importData: any;
  @Input() isDialogVisible$: Observable<boolean> = of(false);

  treeBoxValue: string[];
  tooltipContent: string;
  target: any;
  isVisible: boolean = false;

  constructor() {
    this.treeBoxValue = [];
  }
  ngOnInit(): void {
    this.isDialogVisible$.subscribe((isDialogVisible) => {
      if (isDialogVisible) {
        if (this.treeView && this.treeView.instance) {
          this.treeView.instance.unselectAll();
          this.treeBoxValue = [];
        }
      }
    })
  }

  onDropDownBoxValueChanged(e) {
    if (this.treeView) {
      this.updateSelection(this.treeView.instance);
    }
  }

  onTreeViewReady(e) {
    this.updateSelection(e.component);
    let elements = e.component.element().querySelectorAll(".dx-treeview-item");

    elements.forEach((el: any, index: number) => {
      el.addEventListener("mouseenter", event=>this.setTreViewItemProperties(event, e, index) );
    });
  }

  onTreeViewSelectionChanged(e) {
    this.treeBoxValue = e.component.getSelectedNodeKeys();
  }

  
  private setTreViewItemProperties(event, parentEvent, index) {
    this.tooltipContent = parentEvent.component.getDataSource().items()[index].name;
    this.target = event.target;
    this.isVisible = true;
  }

  private updateSelection(treeViewInstance: any) {
    if (!treeViewInstance) return;

    if (!this.treeBoxValue || this.treeBoxValue.length === 0) {
      treeViewInstance.unselectAll();
      return;
    }

    this.treeBoxValue.forEach(((value) => {
      treeViewInstance.selectItem(value);
    }));

  }


}