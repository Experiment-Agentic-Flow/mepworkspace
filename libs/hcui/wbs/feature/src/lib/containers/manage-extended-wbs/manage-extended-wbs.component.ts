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
export class ManageExtendedWbsComponent implements OnInit, OnDestroy {
  @Input() isSliderOpened: boolean;
  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;
  private readonly unsubscribe = new Subject<void>();

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  activeWbsNodes: WbsNode[] = [];
  dataSource: DataSource;
  newItem: any;
  customerForestId: string;
  regionIndustryReferenceTreeId: any;
  isNewRowValid: boolean = true;
  newWbsTag: WbsNode;
  defaultNodeCopies: WbsNode[];
  isAlive = true;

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
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.allowUpdating = true;
    this.gridOptions.paging.enabled = true;
    this.gridOptions.grouping.autoExpandAll = true;
    this.gridOptions.onEditorPreparing = this.onEditorPreparing;
    this.gridOptions.onEditingStart = this.onEditingStart;
    this.gridOptions.onRowValidating = this.onRowValidating;
    this.gridOptions.onRowRemoved = () => this.onRowRemoved();
    this.gridOptions.onSaving = this.onSavingWbs;
    this.gridOptions.onRowClick = this.onRowClick;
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

    this.wbsFacade.defaultNodeCopies$.pipe(takeWhile(() => this.isAlive)).subscribe((defaultNodeCopies) => {
      this.defaultNodeCopies = cloneDeep(defaultNodeCopies);
    });

    this.wbsFacade.customerForestId$.pipe(take(1)).subscribe((customerForestId) => {
      this.customerForestId = customerForestId;
    });

    const tagNameColumn = this.gridOptions.columns.find(
      (column) => column.dataField === this.columnDefinitions.tagName.dataField
    );

    tagNameColumn.validationRules = this.validationRules;

    this.wbsFacade.customerWbsNodes$.pipe(takeUntil(this.unsubscribe)).subscribe((customerWbsNodes) => {
      this.activeWbsNodes = cloneDeep(customerWbsNodes);
    });

    this.updateDataSource();
  }

  onEditorPreparing = (e) => {
    e.editorOptions.placeholder = this.translocoService.translate('workBreakdownStructure.addTag');
  };

  onEditingStart = (e) => {
    if (e?.data?.isNewNode === false) {
      e.cancel = true;
      this.mepGrid.dxGrid.instance.selectRows([e.data.id], false);
      this.onRowClick(e);
    }
  };

  onRowValidating = (e) => {
    if (e.isValid) {
      this.newWbsTag = <any>{
        id: e.oldData.id,
        forestId: e.oldData.forestId,
        nodeName: e.newData.nodeName,
        treeId: e.oldData.treeId,
      };

      this.isNewRowValid = true;
    } else {
      this.isNewRowValid = false;
    }
  };

  onSavingWbs = (e) => {
    if (e.changes.length !== 0 && this.isNewRowValid) {
      //this.createNode(this.newWbsTag);
    }
  };

  validateExistingWbs(options: { data?: any; value: string }) {
    const nodeToBeAdded: WbsNode = {
      forestId: options.data.forestId,
      id: options.data.id,
      nodeName: options.value,
      treeId: options.data.treeId,
      deleted: false,
      isDefaultNodeCopy: false,
    };
    const nodeNameTrimed = nodeToBeAdded.nodeName.replace(/\s{2,}/g, ' ').trim();
    const activeNodes = this.activeWbsNodes.filter((node) => node.treeId === nodeToBeAdded.treeId);

    const existingNode = activeNodes.filter((node) => node.nodeName === nodeNameTrimed);

    if (existingNode.length !== 0) {
      return false;
    } else {
      return true;
    }
  }

  updateDataSource() {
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

    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [...this.activeWbsNodes],
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }

  private createNode(node: WbsNode) {
    this.wbsFacade.createNode(node);
    this.dataSource
      .store()
      .insert(node)
      .then((data) => {
        this.dataSource.reload();
      });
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
    this.isAlive = false;
    this.unsubscribe.next();
    this.wbsFacade.toggleManageWbsSlider(false);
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
