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
  selectedItemKey: string;
  defaultNodeCopies: WbsNode[];
  customerForestId: string;
  isAlive = true;
  private isDeleteButtonEnabledSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isDeleteButtonEnabled$ = this.isDeleteButtonEnabledSource.asObservable();
  private deleteTagTooltip: BehaviorSubject<string> = new BehaviorSubject(
    this.translocoService.translate('workBreakdownStructure.deleteTagDisabled')
  );
  deleteTagTooltip$ = this.deleteTagTooltip.asObservable();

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
        tooltipText$: this.deleteTagTooltip$,
        disableItem$: this.isDeleteButtonEnabled$.pipe(map((isDeleteButtonEnabled) => !isDeleteButtonEnabled)),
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

    this.isDeleteButtonEnabledSource.next(false);
    this.deleteTagTooltip.next(this.translocoService.translate('workBreakdownStructure.deleteTagDisabled'));
    dxGridInstance.clearSelection();

    this.wbsFacade.toggleManageWbsSlider(false);
  }

  ngOnChanges() {
    this.updateDataSource();
  }

  deleteSelectedNode() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    const selectedRowIndex = dxGridInstance.getRowIndexByKey(this.selectedItemKey);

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
    this.selectedItemKey = null;
    this.wbsFacade.bulkUpdateNodes([nodeToBeDeleted], this.customerForestId, nodeToBeDeleted.treeId);
  }

  onRowClick = (event) => {
    if (event?.data?.id) {
      const dxGridInstance = this.mepGrid.dxGrid.instance;
      if (this.selectedItemKey === event.data.id) {
        this.isDeleteButtonEnabledSource.next(false);
        this.deleteTagTooltip.next(this.translocoService.translate('workBreakdownStructure.deleteTagDisabled'));
        this.selectedItemKey = null;
        dxGridInstance.clearSelection();
      } else {
        this.isDeleteButtonEnabledSource.next(true);
        this.deleteTagTooltip.next(this.translocoService.translate('workBreakdownStructure.deleteTagEnabled'));
        this.selectedItemKey = event.data.id;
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
    this.isDeleteButtonEnabledSource.next(false);
    this.deleteTagTooltip.next(this.translocoService.translate('workBreakdownStructure.deleteTagDisabled'));
  }
}
