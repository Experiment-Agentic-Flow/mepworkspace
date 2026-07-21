import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { DxTreeViewComponent, DxDropDownBoxModule, DxTreeViewModule } from 'devextreme-angular';
import { Observable, of } from 'rxjs';
import { AsyncPipe, UpperCasePipe } from '@angular/common';
import { DxTemplateModule } from 'devextreme-angular/core';
import { FormsModule } from '@angular/forms';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-import-dialog',
  templateUrl: './import-dialog.component.html',
  styleUrls: ['./import-dialog.component.scss'],
  standalone: true,
  imports: [
    TranslocoModule,
    FormsModule,
    DxDropDownBoxModule,
    DxTemplateModule,
    DxTreeViewModule,
    AsyncPipe,
    UpperCasePipe,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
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
    });
  }

  onDropDownBoxValueChanged(e) {
    if (this.treeView) {
      this.updateSelection(this.treeView.instance);
    }
  }

  onTreeViewSelectionChanged(e) {
    this.treeBoxValue = e.component.getSelectedNodeKeys();
  }

  private updateSelection(treeViewInstance: any) {
    if (!treeViewInstance) return;

    if (!this.treeBoxValue || this.treeBoxValue.length === 0) {
      treeViewInstance.unselectAll();
      return;
    }
    this.treeBoxValue.forEach((value) => {
      treeViewInstance.selectItem(value);
    });
  }
}
