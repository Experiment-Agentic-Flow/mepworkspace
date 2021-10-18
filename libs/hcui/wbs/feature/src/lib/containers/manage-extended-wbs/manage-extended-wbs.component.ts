import { Component, Input, OnChanges, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { map, take, takeUntil, takeWhile } from 'rxjs/operators';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { cloneDeep } from 'lodash';
import { Guid } from 'guid-typescript';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { createGridOptions, MEPGridComponent, MEPGridOptions, createRequiredRule, createCustomRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ManageExtendedWbsGridColumnDefinition } from '../../components/configuration/manage-extended-wbs-grid-column-definition';
import { defaultDeleteToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { BehaviorSubject } from 'rxjs';
import { CustomRule, RequiredRule } from 'devextreme/ui/validation_engine';
import { Subject } from 'rxjs';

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

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  activeWbsNodes: WbsNode[] = [];
  deletedWbsNodes: WbsNode[] = [];
  dataSource: DataSource;
  newItem: any;
  customerForestId: string;
  regionIndustryReferenceTreeId: any;
  isNewRowValid: boolean = true;
  newWbsTagNode: WbsNode;
  defaultNodeCopies: WbsNode[];
  nodeToBeDeleted: WbsNode;

  private readonly unsubscribe = new Subject<void>();
  private selectedRowId = new BehaviorSubject<string>(null);
  selectedRowId$ = this.selectedRowId.asObservable();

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

    this.wbsFacade.customerWbsNodes$.pipe(takeUntil(this.unsubscribe)).subscribe((customerWbsNodes) => {
      this.activeWbsNodes = cloneDeep(customerWbsNodes);
    });

    this.wbsFacade.customerForestId$.pipe(take(1)).subscribe((customerForestId) => {
      this.customerForestId = customerForestId;
    });

    this.wbsFacade.isNodeCreated$.pipe(takeUntil(this.unsubscribe)).subscribe((isNodeCreated) => {
      if(isNodeCreated) {
        //this.updateDataSource();
      }
    })

    this.wbsStateService.estimateWbsTreeList$.pipe(take(1)).subscribe((wbsTreeList) => {
      const emptyCategories = wbsTreeList.filter((x) => !this.activeWbsNodes.find((tree) => x.id === tree.treeId));
      //Add fake tree to empty category
      emptyCategories.forEach((category) => {
        const newNode = <any>{
          id: Guid.create(),
          nodeName: this.translocoService.translate('workBreakdownStructure.treeNames.emptyCategory'),
          treeId: category.id,
          isEmptyNode: true,
        };
        this.activeWbsNodes.push(newNode);
      });
    });

    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.allowUpdating = true;
    this.gridOptions.paging.enabled = true;
    this.gridOptions.grouping.autoExpandAll = true;
    this.gridOptions.onEditingStart = (event) => this.onEditingStart(event);
    this.gridOptions.onEditorPreparing = this.onEditorPreparing;
    
    this.gridOptions.onRowClick = this.onRowClick;
    this.gridOptions.onRowRemoved = () => this.onRowRemoved();
    this.gridOptions.onRowValidating = (event) => this.onRowValidating(event);
    
    this.gridOptions.onSaving = (event) => this.onSavingWbs(event);
    //this.configureDataGrid();
    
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

    const tagNameColumn = this.gridOptions.columns.find(
      (column) => column.dataField === this.columnDefinitions.tagName.dataField
    );
    tagNameColumn.validationRules = this.validationRules;

    //this.configureDataGrid();
    this.updateDataSource();
  }

  onEditorPreparing = (event) => {
    event.editorOptions.placeholder = this.translocoService.translate('workBreakdownStructure.addTag');
  };

  onEditingStart = (event) => {
    if (event.data?.isNewNode == null) {
      event.cancel = true;
      this.mepGrid.dxGrid.instance.selectRows([event.data.id], false);
      this.onRowClick(event);
    }
  };

  onRowValidating(rowData) {
    if (rowData.isValid) {
      this.newWbsTagNode = <WbsNode>{
        id: null,
        forestId: rowData.oldData.forestId,
        nodeName: rowData.newData.nodeName,
        treeId: rowData.oldData.treeId,
      };

      this.isNewRowValid = true;
    } else {
      this.isNewRowValid = false;
    }
  };

  onSavingWbs = (event) => {
     //if remove => return
    if (event.changes.length !== 0 && this.isNewRowValid && event.changes[0].type !== 'remove') {
        let newNode: WbsNode;
        //Check if the node being inserted was either a deleted customer node or a deleted default node.
        //If it is then it is a node to be reactivated so set it to deleted=false otherwise it is a completely new node.
        const nodeForReactivation =
          this.deletedWbsNodes.find((node) => node.nodeName === this.newWbsTagNode.nodeName && node.treeId === this.newWbsTagNode.treeId) ||
          this.defaultNodeCopies.find((node) => node.nodeName === this.newWbsTagNode.nodeName && node.deleted === true && node.treeId === this.newWbsTagNode.treeId);
        if (nodeForReactivation != null) {
          newNode = nodeForReactivation;
          newNode.deleted = false;

          this.wbsFacade.bulkUpdateNodes([nodeForReactivation], this.customerForestId, nodeForReactivation.treeId);
          
        } else {
          newNode = {
            id: null,
            nodeName: this.newWbsTagNode.nodeName,
            forestId: this.customerForestId,
            treeId: this.newWbsTagNode.treeId,
            deleted: false,
          };

          this.createNode(newNode);
        }
    }
  };

  validateExistingWbs(options: { data?: any; value: string }) {
    const newNode: WbsNode = {
      id: null,
      forestId: options.data.forestId,
      nodeName: options.value,
      treeId: options.data.treeId,
      deleted: false,
      isDefaultNodeCopy: false,
    };
    const nodeNameTrimed = newNode.nodeName.replace(/\s{2,}/g, ' ').trim();
    const activeNodes = this.activeWbsNodes.filter((node) => node.treeId === newNode.treeId);

    const existingNode = activeNodes.find((node) => node.nodeName === nodeNameTrimed);

    if (existingNode) {
      return false;
    } else {
      return true;
    }
  }

  updateDataSource() {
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

  ngOnDestroy() {
    this.unsubscribe.next();
    this.wbsFacade.toggleManageWbsSlider(false);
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

  private configureDataGrid() {
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.allowUpdating = true;
    this.gridOptions.paging.enabled = true;
    this.gridOptions.grouping.autoExpandAll = true;
    this.gridOptions.onEditorPreparing = this.onEditorPreparing;
    this.gridOptions.onEditingStart = (e) => this.onEditingStart(e);
    this.gridOptions.onRowValidating = (e) => this.onRowValidating(e);
    this.gridOptions.onRowRemoved = () => this.onRowRemoved();
    this.gridOptions.onSaving = (e) => this.onSavingWbs(e);
    this.gridOptions.onRowClick = this.onRowClick;    
  }

  private createNode(node: WbsNode) {
    this.wbsFacade.createNode(node);
    this.reloadDataSource(node);
  }

  private reloadDataSource(node: WbsNode) {
    this.dataSource
      .store()
      .insert(node)
      .then(() => {
        this.dataSource.reload();
      });
    this.selectedRowId.next(null);
  }
}
