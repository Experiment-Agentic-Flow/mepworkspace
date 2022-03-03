import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { WbsNode, WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { map, switchMap, take, takeUntil } from 'rxjs/operators';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { cloneDeep } from 'lodash';
import { Guid } from 'guid-typescript';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import {
  createGridOptions,
  MEPGridComponent,
  MEPGridOptions,
  createRequiredRule,
  createCustomRule,
  MEPColumnOptions,
  createExtensionMethods,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ManageExtendedWbsGridColumnDefinition } from '../../components/configuration/manage-extended-wbs-grid-column-definition';
import { defaultDeleteToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { BehaviorSubject, Subject, combineLatest } from 'rxjs';
import { CustomRule, RequiredRule } from 'devextreme/ui/validation_engine';
import { WBSGridExtensionMethods } from '../../components/configuration/wbs-grid-extension-methods';

@Component({
  selector: 'mep-manage-extended-wbs',
  templateUrl: './manage-extended-wbs.component.html',
  styleUrls: ['./manage-extended-wbs.component.scss'],
  providers: [ManageExtendedWbsGridColumnDefinition],
})
export class ManageExtendedWbsComponent implements OnInit, OnDestroy, OnChanges {
  @Input() isSliderOpened: boolean;
  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;
  @Output() closeManageWbsSlider = new EventEmitter();

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  customerWbsNodes: WbsNodeExtended[] = [];
  deletedWbsNodes: WbsNode[] = [];
  dataSource: DataSource;
  customerForestId: string;
  newWbsTagNode: WbsNode;
  defaultNodeCopies: WbsNode[];
  nodeToBeDeleted: WbsNode;
  tagNameColumn: MEPColumnOptions;
  indexOfEditedRow = -1; //used when the selection is changed from a new row which is in edit mode
  isNodeReactivated = false;
  emptyCategories: WorkBreakdownTree[] = [];

  private readonly unsubscribe = new Subject<void>();
  private selectedRowId = new BehaviorSubject<string>(null);
  selectedRowId$ = this.selectedRowId.asObservable();
  private isManageWbsSliderOpen = new BehaviorSubject<boolean>(true);
  isManageWbsSliderOpen$ = this.isManageWbsSliderOpen.asObservable();

  validationRules: [RequiredRule, CustomRule] = [
    createRequiredRule({
      type: 'required',
      trim: true,
      message: this.translocoService.translate('workBreakdownStructure.workBreakdownValidations.emptyTagName'),
    }),
    createCustomRule({
      type: 'custom',
      message: this.translocoService.translate('workBreakdownStructure.workBreakdownValidations.alreadyExists'),
      ignoreEmptyValue: true,
      reevaluate: true,
      validationCallback: (options: { data?: any; value: string }) => this.validateExistingWbs(options),
    }),
  ];

  constructor(
    private wbsFacade: WbsFacade,
    private columnDefinitions: ManageExtendedWbsGridColumnDefinition,
    private wbsStateService: WbsStateService,
    private translocoService: TranslocoService
  ) {}

  gridOptions: MEPGridOptions = createGridOptions({
    columns: [this.columnDefinitions.tagName, this.columnDefinitions.category],
  });

  ngOnInit() {
    this.wbsFacade.defaultNodeCopies$.pipe(takeUntil(this.unsubscribe)).subscribe((defaultNodeCopies) => {
      this.defaultNodeCopies = cloneDeep(defaultNodeCopies);
    });

    this.wbsFacade.deletedWbsNodes$.pipe(takeUntil(this.unsubscribe)).subscribe((deletedWbsNodes) => {
      this.deletedWbsNodes = cloneDeep(deletedWbsNodes);
    });

    const wbsTreeList$ = this.wbsStateService.estimateWbsTreeList$.pipe(
      switchMap((estimateWbsTreeList) => {
        const wbsTreeList = cloneDeep(estimateWbsTreeList);
        return this.wbsFacade.getTreeIdColors(wbsTreeList.map((tree) => tree.id)).pipe(
          map((data) => {
            wbsTreeList.forEach((wbsTree) => {
              wbsTree.color = data.find((item) => item.treeId === wbsTree.id)?.color;
            });
            return wbsTreeList;
          })
        );
      }),
      take(1)
    );

    combineLatest([this.wbsFacade.customerWbsNodes$, wbsTreeList$, this.wbsFacade.customerForestId$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([customerWbsNodes, wbsTreeList, customerForestId]) => {
        this.customerForestId = customerForestId;
        this.customerWbsNodes = cloneDeep(customerWbsNodes);
        this.customerWbsNodes = this.mapExtendedNodes(wbsTreeList, this.customerWbsNodes);

        this.emptyCategories = wbsTreeList.filter((x) => !this.customerWbsNodes.find((tree) => x.id === tree.treeId));
        //Add fake tree to empty category
        this.emptyCategories.forEach((category) => {
          const newNode = <any>{
            id: Guid.create().toString(),
            nodeName: this.translocoService.translate('workBreakdownStructure.treeNames.emptyCategory'),
            treeId: category.id,
            forestId: this.customerForestId,
            color: category.color,
            isPlaceholderRow: true,
          };
          this.customerWbsNodes.push(newNode);
        });

        //when a node is reactivated, the row key (represented by node id) has to be the same as the reactivated node
        //without updating the data source manually, the node will have the id set with the key of the new added row
        if (this.emptyCategories.length > 0 || this.isNodeReactivated) {
          this.updateDataSource();
          this.isNodeReactivated = false;
        }
      });

    this.configureGridOptions();
    this.updateDataSource();
  }

  ngOnChanges() {
    this.updateDataSource();
  }

  deleteSelectedNode() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    const selectedRowIndex = dxGridInstance.getRowIndexByKey(this.selectedRowId.value);

    const selectedRowsData = dxGridInstance.getSelectedRowsData();
    const selectedNode: WbsNode = selectedRowsData[0];

    if (selectedNode.forestId === this.customerForestId) {
      selectedNode.deleted = true;
      this.nodeToBeDeleted = selectedNode;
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

      this.nodeToBeDeleted = defaultNode;
    }

    dxGridInstance.deleteRow(selectedRowIndex);
    this.selectedRowId.next(null);
    this.wbsFacade.bulkUpdateNodes([this.nodeToBeDeleted], this.customerForestId, this.nodeToBeDeleted.treeId);
  }

  onCancel() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    this.selectedRowId.next(null);
    dxGridInstance.clearSelection();
    this.isManageWbsSliderOpen.next(false);
    this.closeManageWbsSlider.emit();
  }

  onCellPrepared = (e: any) => {
    // Add a left colored border for all rows of type 'data' and the columns containing tag name (column at index 1)
    if (e && e.columnIndex === 1 && e.rowType === 'data' && e.data) {
      e.cellElement.style.borderLeft = '2px solid';
      e.cellElement.style.borderLeftColor = e.data.color;
    }
    // Add a left colored border for all rows of type 'group' that are displaying the category name (the displayValue type is string)
    if (e && e.rowType === 'group' && typeof e.displayValue === 'string' && e.data) {
      const color = e.data.collapsedItems ? e.data.collapsedItems[0].color : e.data.items[0].color;
      e.cellElement.style.borderLeft = '2px solid';
      e.cellElement.style.borderLeftColor = color;
    }
  };

  onEditCanceled() {
    const gridInstance = this.mepGrid.dxGrid.instance;
    let rowIndexToDelete;

    //if a previous edited row was deselected, cancel the edit and delete that row
    if (this.indexOfEditedRow !== -1) {
      rowIndexToDelete = this.indexOfEditedRow;
      this.indexOfEditedRow = -1;
    } else {
      //when the edited row is canceled, delete the row
      const rowKey = gridInstance.getSelectedRowKeys()[0];
      rowIndexToDelete = gridInstance.getRowIndexByKey(rowKey);
    }

    const rows = gridInstance.getVisibleRows();
    const row = rows[rowIndexToDelete];
    const rowData = row.data;
    //if the canceled editing row is part of an empty category, update it with the placeholder information
    if (this.emptyCategories.some((category) => category.id === rowData?.treeId)) {
      const newItem = rowData;
      newItem.isPlaceholderRow = true;
      newItem.nodeName = this.translocoService.translate('workBreakdownStructure.treeNames.emptyCategory');
      const dataSource = gridInstance.getDataSource();
      dataSource.store().push([{ type: 'update', data: newItem, key: newItem.id }]);
      gridInstance.refresh(true);
      this.selectedRowId.next(null);
      return;
    }

    gridInstance.deleteRow(rowIndexToDelete);
  }

  onEditorPrepared = (event) => {
    if (event.editorOptions.placeholder == null) {
      event.editorOptions.placeholder = this.translocoService.translate('workBreakdownStructure.addTag');
    }
  };

  onRowClick = (event) => {
    if (event == null || event.data == null) {
      return;
    }

    const dxGridInstance = this.mepGrid.dxGrid.instance;
    const eventData = event.data;

    //activate/deactivate delete button if the row type is data and the row is not in edit mode or is not a placeholder
    if (event.rowType === 'data' && !eventData.isPlaceholderRow && !event.isEditing) {
      if (this.selectedRowId.value === eventData.id) {
        this.selectedRowId.next(null);
        dxGridInstance.clearSelection();
      } else {
        this.selectedRowId.next(eventData.id);
      }
    }
  };

  onRowRemoving() {
    //deactivate delete button when a row is removed
    this.selectedRowId.next(null);
  }

  onRowValidating(rowData) {
    if (rowData.isValid) {
      this.newWbsTagNode = <WbsNode>{
        id: rowData.key,
        forestId: rowData.oldData.forestId,
        nodeName: rowData.newData.nodeName,
        treeId: rowData.oldData.treeId,
      };

      return true;
    }
    return false;
  }

  onSaved(event) {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    //clear row selection after a row is updated
    if (event.changes[0].type === 'update') {
      //isNewNode property is used when a new row is added for a grouping
      //once the row is saved, set isNewNode on false
      event.changes[0].data.isNewNode = false;
      event.changes[0].data.isPlaceholderRow = false;
      dxGridInstance.clearSelection();
    }
  }

  onSavingWbs = (event) => {
    //if no changes are done in the editing row, don't commit the row
    //this will not save an empty row when the user doesn't provide a tag name in the editing row
    if (event.changes.length === 0) {
      event.cancel = true;
      return;
    }

    //save functionality is applicable only for insert/update type events when a new tag is added in a row
    if (event.changes[0].type !== 'remove') {
      let newNode: WbsNode;
      //Check if the node being inserted was either a deleted customer node or a deleted default node.
      //If it is then it is a node to be reactivated so set it to deleted=false otherwise it is a completely new node.
      const nodeForReactivation =
        this.deletedWbsNodes.find(
          (node) => node.nodeName === this.newWbsTagNode.nodeName && node.treeId === this.newWbsTagNode.treeId
        ) ||
        this.defaultNodeCopies.find(
          (node) =>
            node.nodeName === this.newWbsTagNode.nodeName &&
            node.deleted === true &&
            node.treeId === this.newWbsTagNode.treeId
        );
      if (nodeForReactivation != null) {
        newNode = nodeForReactivation;
        newNode.deleted = false;
        this.isNodeReactivated = true;

        this.wbsFacade.bulkUpdateNodes([newNode], this.customerForestId, nodeForReactivation.treeId);
      } else {
        newNode = {
          id: this.newWbsTagNode.id,
          nodeName: this.newWbsTagNode.nodeName,
          forestId: this.customerForestId,
          treeId: this.newWbsTagNode.treeId,
          deleted: false,
        };

        this.wbsFacade.createNode(newNode);
      }
    }
  };

  onSelectionChanged(event) {
    //this code covers the case when the user selects a row while another row is in edit mode
    if (event.currentDeselectedRowKeys.length > 0 && event.currentSelectedRowKeys.length > 0) {
      const deselectedRowKey = event.currentDeselectedRowKeys[0];
      const gridInstance = event.component;
      const rows = gridInstance.getVisibleRows();
      const rowIndex = gridInstance.getRowIndexByKey(deselectedRowKey);
      const row = rows[rowIndex];
      //if the row is in edit mode and has the isNewNode set to true, cancel the edit and set its index on indexOfEditedRow
      if (row != null && row.isEditing && row.data.isNewNode) {
        this.indexOfEditedRow = rowIndex;
        event.component.cancelEditData();
      }

      if (event.selectedRowsData[0]?.isPlaceholderRow) {
        this.selectedRowId.next(null);
      }
    }
  }

  onToolbarPreparing = (event) => {
    event.toolbarOptions.elementAttr = { id: 'manageWbsActionToolBar', class: 'mep-toolbar-compact' };
  };

  updateDataSource() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [...this.customerWbsNodes],
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }

  validateExistingWbs(options: { data?: any; value: string }) {
    const nodeName = options.value;
    const treeId = options.data.treeId;

    const nodeNameTrimed = nodeName.replace(/\s{2,}/g, ' ').trim();
    const activeNodes = this.customerWbsNodes.filter((node) => node.treeId === treeId);

    const existingNode = activeNodes.find((node) => node.nodeName === nodeNameTrimed);

    if (existingNode) {
      return false;
    } else {
      return true;
    }
  }

  private configureGridOptions() {
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'row';
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.paging.enabled = true;
    this.gridOptions.grouping.autoExpandAll = true;
    this.gridOptions.onEditCanceled = () => this.onEditCanceled();
    this.gridOptions.onEditorPrepared = this.onEditorPrepared;
    this.gridOptions.onRowClick = this.onRowClick;
    this.gridOptions.onRowRemoving = () => this.onRowRemoving();
    this.gridOptions.onCellPrepared = (e) => this.onCellPrepared(e);
    this.gridOptions.onRowValidating = (event) => this.onRowValidating(event);
    this.gridOptions.onSaved = (event) => this.onSaved(event);
    this.gridOptions.onSaving = (event) => this.onSavingWbs(event);
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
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
        disableItem$: this.selectedRowId.asObservable().pipe(map((row) => row == null)),
        itemClicked: () => this.deleteSelectedNode(),
      },
    ] as MEPToolbarItem[];

    this.tagNameColumn = this.gridOptions.columns.find(
      (column) => column.dataField === this.columnDefinitions.tagName.dataField
    );
    this.tagNameColumn.validationRules = this.validationRules;

    this.gridOptions.extensionMethods = createExtensionMethods(<WBSGridExtensionMethods>{
      customerForestId: this.customerForestId,
    });
  }

  private mapExtendedNodes(estimateTrees: WorkBreakdownTree[], nodes: WbsNode[]) {
    return nodes.map((node) => {
      const treeInfo = estimateTrees.find((tree) => tree.id === node.treeId);
      const nodeExtended: WbsNodeExtended = {
        id: node.id,
        nodeName: node.nodeName,
        treeId: node.treeId,
        forestId: node.forestId,
        treeName: treeInfo?.name,
        color: treeInfo?.color,
        isSelected: false,
      };

      return nodeExtended;
    });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.isManageWbsSliderOpen.next(false);
    this.closeManageWbsSlider.emit();
  }
}
