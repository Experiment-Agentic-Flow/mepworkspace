import { Component, OnInit, ViewChild } from '@angular/core';
import contentLifecycleMockData from '../../assets/json/content-lifecycle-tool.json';
import { ContentLifecycleTool } from '@hcworkspace/construction-content-portal/content-tools/model';
import { DxTreeListComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-content-lifecycle-tool-grid',
  templateUrl: './content-lifecycle-tool-grid.component.html',
  styleUrls: ['./content-lifecycle-tool-grid.component.scss']
})
export class ContentLifecycleToolGridComponent implements OnInit {

  @ViewChild(DxTreeListComponent, { static: false }) treeList: DxTreeListComponent;
  readonly translationBaseSelector = 'contentTools';
  public contentLifecycleDataSource: ContentLifecycleTool[];

  constructor() { }

  ngOnInit(): void {
    this.contentLifecycleDataSource = contentLifecycleMockData;
  }

  public onToggleSoftDelete(e, cellData): void{
    let mfrIndex, productIndex, componentIndex;
    switch(cellData.data.isType) {
      case 'manufacturer':
        mfrIndex = this.contentLifecycleDataSource.findIndex(res => res.id === cellData.data.id);

        this.contentLifecycleDataSource[mfrIndex].softDelete = e.value;
        break;
      case 'product':
        mfrIndex = this.contentLifecycleDataSource.findIndex(res => res.parentId === cellData.data.parentId);
        productIndex = this.contentLifecycleDataSource[mfrIndex].childItems.findIndex(r => r.id === cellData.data.id);

        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].softDelete = e.value;
        this.contentLifecycleDataSource[mfrIndex].changeStatus = true;
        break;
      case 'component':
        mfrIndex = this.contentLifecycleDataSource.findIndex(res => res.parentId === cellData.data.mfrId);
        productIndex = this.contentLifecycleDataSource[mfrIndex].childItems.findIndex(r => r.id === cellData.data.parentId);
        componentIndex = this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].childItems.findIndex(r => r.id === cellData.data.id);

        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].childItems[componentIndex].softDelete = e.value;
        this.contentLifecycleDataSource[mfrIndex].changeStatus = true;
        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].changeStatus = true;
        break;
    }
    this.treeList.instance.refresh();
  }

  public onToggleDisconnected(e, cellData): void{
    let mfrIndex, productIndex, componentIndex;
    switch(cellData.data.isType) {
      case 'manufacturer':
        mfrIndex = this.contentLifecycleDataSource.findIndex(res => res.id === cellData.data.id);

        this.contentLifecycleDataSource[mfrIndex].disconnected = e.value;
        break;
      case 'product':
        mfrIndex = this.contentLifecycleDataSource.findIndex(res => res.parentId === cellData.data.parentId);
        productIndex = this.contentLifecycleDataSource[mfrIndex].childItems.findIndex(r => r.id === cellData.data.id);

        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].disconnected = e.value;
        this.contentLifecycleDataSource[mfrIndex].changeStatus = true;
        break;
      case 'component':
        mfrIndex = this.contentLifecycleDataSource.findIndex(res => res.parentId === cellData.data.mfrId);
        productIndex = this.contentLifecycleDataSource[mfrIndex].childItems.findIndex(r => r.id === cellData.data.parentId);
        componentIndex = this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].childItems.findIndex(r => r.id === cellData.data.id);

        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].childItems[componentIndex].disconnected = e.value;
        this.contentLifecycleDataSource[mfrIndex].changeStatus = true;
        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].changeStatus = true;
        break;
    }
    this.treeList.instance.refresh();
  }

  public onToggleDisabled(e, cellData): void{
    let mfrIndex, productIndex, componentIndex;
    switch(cellData.data.isType) {
      case 'manufacturer':
        mfrIndex = this.contentLifecycleDataSource.findIndex(res => res.id === cellData.data.id);

        this.contentLifecycleDataSource[mfrIndex].disabled = e.value;
        break;
      case 'product':
        mfrIndex = this.contentLifecycleDataSource.findIndex(res => res.parentId === cellData.data.parentId);
        productIndex = this.contentLifecycleDataSource[mfrIndex].childItems.findIndex(r => r.id === cellData.data.id);

        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].disabled = e.value;
        this.contentLifecycleDataSource[mfrIndex].changeStatus = true;
        break;
      case 'component':
        mfrIndex = this.contentLifecycleDataSource.findIndex(res => res.parentId === cellData.data.mfrId);
        productIndex = this.contentLifecycleDataSource[mfrIndex].childItems.findIndex(r => r.id === cellData.data.parentId);
        componentIndex = this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].childItems.findIndex(r => r.id === cellData.data.id);

        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].childItems[componentIndex].disabled = e.value;
        this.contentLifecycleDataSource[mfrIndex].changeStatus = true;
        this.contentLifecycleDataSource[mfrIndex].childItems[productIndex].changeStatus = true;
        break;
    }
    this.treeList.instance.refresh();
  }

}
