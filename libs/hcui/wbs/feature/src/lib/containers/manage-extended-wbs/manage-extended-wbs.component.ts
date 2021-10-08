import { Component, Input, OnInit } from '@angular/core';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { take } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ManageExtendedWbsGridColumnDefinition } from '../../components/configuration/manage-extended-wbs-grid-column-definition';

@Component({
  selector: 'mep-manage-extended-wbs',
  templateUrl: './manage-extended-wbs.component.html',
  styleUrls: ['./manage-extended-wbs.component.scss'],
  providers: [ManageExtendedWbsGridColumnDefinition],
})
export class ManageExtendedWbsComponent implements OnInit {
  @Input() isSliderOpened: boolean;
  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;

  activeWbsNodes: WbsNode[];
  dataSource: DataSource;
  wbsTreeList: WorkBreakdownTree[];

  constructor(private wbsFacade: WbsFacade, private columnDefinitions: ManageExtendedWbsGridColumnDefinition) {}

  gridOptions: MEPGridOptions = createGridOptions({
    columns: [this.columnDefinitions.tagName, this.columnDefinitions.category],
  });

  ngOnInit() {
    this.updateDataSource();
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'row';
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.paging.enabled = true;
    this.gridOptions.grouping.autoExpandAll = true;
  }

  updateDataSource() {
    this.wbsFacade.customerWbsNodes$.pipe(take(1)).subscribe((customerWbsNodes) => {
      this.activeWbsNodes = cloneDeep(customerWbsNodes);
    });
    this.wbsTreeList = this.columnDefinitions.wbsTreeList;
    // const tree = this.wbsTreeList.find((tree) => tree.id === value.treeId);
    const emptyCategories = this.wbsTreeList.filter((x) => !this.activeWbsNodes.find((tree) => x.id === tree.treeId));
    console.log(emptyCategories);
    emptyCategories.forEach(category => {
      const newNode = <WbsNode>{
        deleted: undefined,
        forestId: 'forestId_dev',
        id: 'id' + category.id,
        isDefaultNodeCopy: false,
        nodeName: 'emptyNode',
        treeId: category.id,
      };
      this.activeWbsNodes.push(newNode);
    });


    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [...this.activeWbsNodes],
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }

  onCancel() {
    this.wbsFacade.toggleManageWbsSlider(false);
  }

  ngOnChanges() {
    this.updateDataSource();
  }
}
