import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { map, take, takeWhile } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { createGridOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ManageExtendedWbsGridColumnDefinition } from '../../components/configuration/manage-extended-wbs-grid-column-definition';
import { defaultDeleteToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject } from 'rxjs';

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

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  activeWbsNodes: WbsNode[];
  dataSource: DataSource;
  defaultNodeCopies: WbsNode[];
  customerForestId: string;
  isAlive = true;

  private selectedRowId = new BehaviorSubject<string>(null);
  selectedRowId$ = this.selectedRowId.asObservable();

  constructor(
    private wbsFacade: WbsFacade,
    private columnDefinitions: ManageExtendedWbsGridColumnDefinition,
    private translocoService: TranslocoService
  ) {}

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
    this.gridOptions.onRowClick = this.onRowClick;
    this.gridOptions.onRowRemoved = () => this.onRowRemoved();
    this.gridOptions.onToolbarPreparing = this.onToolbarPreparing;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        tooltipText$: this.selectedRowId
          .asObservable()
          .pipe(
            map((row) =>
              row != null
                ? this.translocoService.translate('workBreakdownStructure.deleteTagEnabled')
                : this.translocoService.translate('workBreakdownStructure.deleteTagDisabled')
            )
          ),
        disableItem$: this.selectedRowId.asObservable().pipe(map((row) => (row == null))),
        itemClicked: () => this.deleteSelectedNode(),
      },
    ] as MEPToolbarItem[];

    this.wbsFacade.defaultNodeCopies$.pipe(takeWhile(() => this.isAlive)).subscribe((defaultNodeCopies) => {
      this.defaultNodeCopies = cloneDeep(defaultNodeCopies);
    });

    this.wbsFacade.customerForestId$.pipe(take(1)).subscribe((customerForestId) => {
      this.customerForestId = customerForestId;
    });
  }

  updateDataSource() {
    this.wbsFacade.customerWbsNodes$.pipe(take(1)).subscribe((customerWbsNodes) => {
      this.activeWbsNodes = cloneDeep(customerWbsNodes);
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
    const dxGridInstance = this.mepGrid.dxGrid.instance;   
    this.selectedRowId.next(null);
    dxGridInstance.clearSelection();
    this.wbsFacade.toggleManageWbsSlider(false);
  }

  ngOnChanges() {
    this.updateDataSource();
  }

  deleteSelectedNode() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    const selectedRowIndex = dxGridInstance.getRowIndexByKey(this.selectedRowId.value);

    const selectedRowsData = dxGridInstance.getSelectedRowsData();
    const selectedNode: WbsNode = selectedRowsData[0];

    let nodeToBeDeleted: WbsNode;
    if (selectedNode.forestId === this.customerForestId) {
      selectedNode.deleted = true;
      nodeToBeDeleted = selectedNode;
    } else {
      //if the forest of the selected node is different from the customer forest, the node deleted is the default one
      let defaultNode: WbsNode;
      const existingDefaultNode = this.defaultNodeCopies.find((node) => node.id === selectedNode.id);
      if (existingDefaultNode != null) {
        defaultNode = { ...existingDefaultNode };
        defaultNode.deleted = true;
      } else {
        //if the node doesn't exist, the node will be created first and then updated as a deleted node
        //initially, the deleted property is set to false
        defaultNode = {
          id: selectedNode.id,
          nodeName: selectedNode.nodeName,
          forestId: this.customerForestId,
          treeId: selectedNode.treeId,
          deleted: false,
          isDefaultNodeCopy: true,
        };
      }

      nodeToBeDeleted = defaultNode;
    }

    dxGridInstance.deleteRow(selectedRowIndex);
    this.selectedRowId.next(null);
    this.wbsFacade.bulkUpdateNodes([nodeToBeDeleted], this.customerForestId, nodeToBeDeleted.treeId);
  }

  onRowClick = (event) => {
    if (event?.data?.id) {
      const dxGridInstance = this.mepGrid.dxGrid.instance;
      if (this.selectedRowId.value === event.data.id) {
        this.selectedRowId.next(null);
        dxGridInstance.clearSelection();
      } else {
        this.selectedRowId.next(event.data.id);
      }
      if (dxGridInstance.hasEditData()) {
        dxGridInstance.cancelEditData();
      }
    }
  };

  onToolbarPreparing = (event) => {
    event.toolbarOptions.elementAttr = { id: 'manageWbsActionToolBar', class: 'mep-toolbar-compact' };
  };

  onRowRemoved() {
    this.selectedRowId.next(null);
  }
}
