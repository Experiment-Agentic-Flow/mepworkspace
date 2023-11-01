import { Component, OnInit, ViewChild } from '@angular/core';
import contentLifecycleMockData from '../../assets/json/content-lifecycle-tool.json';
import { ContentLifecycleTool } from '@hcworkspace/construction-content-portal/content-tools/model';
import { DxTreeListComponent } from 'devextreme-angular';
import { custom } from 'devextreme/ui/dialog';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-content-lifecycle-tool-grid',
  templateUrl: './content-lifecycle-tool-grid.component.html',
  styleUrls: ['./content-lifecycle-tool-grid.component.scss']
})
export class ContentLifecycleToolGridComponent implements OnInit {

  @ViewChild(DxTreeListComponent, { static: false }) treeList: DxTreeListComponent;
  readonly translationBaseSelector = 'contentTools';
  public contentLifecycleDataSource: ContentLifecycleTool[];
  public dialogFns: DialogFnsType = { alert, custom };

  constructor(private translocoService: TranslocoService) { }

  ngOnInit(): void {
    this.contentLifecycleDataSource = contentLifecycleMockData;
  }

  public onToggleSoftDelete(e, cellData): void{
    this.toggleValue(e, cellData, "softDelete", "isSoftDeleteChanged");
  }

  public onToggleDiscontinued(e, cellData): void{
    this.toggleValue(e, cellData, "discontinued", "isDiscontinuedChanged");
  }

  public onToggleDisabled(e, cellData): void{
    this.toggleValue(e, cellData, "disabled", "isDisabledChanged");
  }

  private toggleValue(e, cellData, item, itemStatus) {
    let mfrIndex, productIndex, componentIndex;
    switch(cellData.data.isType) {
      case 'manufacturer':
        mfrIndex = this.contentLifecycleDataSource.findIndex(res => res.id === cellData.data.id);
        this.contentLifecycleDataSource[mfrIndex][item] = e.value;
        this.contentLifecycleDataSource[mfrIndex][itemStatus] = true;
        break;
      case 'product':
        mfrIndex = this.contentLifecycleDataSource.findIndex(res => res.parentId === cellData.data.parentId);
        productIndex = this.contentLifecycleDataSource[mfrIndex].childItems.findIndex(r => r.id === cellData.data.id);

        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex][item] = e.value;
        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex][itemStatus] = true;
        this.contentLifecycleDataSource[mfrIndex].changeStatus = true;
        break;
      case 'component':
        mfrIndex = this.contentLifecycleDataSource.findIndex(res => res.parentId === cellData.data.mfrId);
        productIndex = this.contentLifecycleDataSource[mfrIndex].childItems.findIndex(r => r.id === cellData.data.parentId);
        componentIndex = this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].childItems.findIndex(r => r.id === cellData.data.id);

        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].childItems[componentIndex][item] = e.value;
        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].childItems[componentIndex][itemStatus] = true;
        this.contentLifecycleDataSource[mfrIndex].changeStatus = true;
        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].changeStatus = true;
        break;
    }
    this.treeList.instance.refresh();
  }

  public canDeactivate() {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`contentTools.confirmation`),
        messageHtml: this.translocoService.translate(`contentTools.exitScreenConfirmMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`contentTools.no`),
            elementAttr: { class: 'modal-blue-button' },
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`contentTools.yes`),
            onClick: () => {
              return true;
            },
          }
        ],
        showTitle: true,
      })
      .show();
    return result.then((dialogResult) => {
      return dialogResult;
    });
  }

}
