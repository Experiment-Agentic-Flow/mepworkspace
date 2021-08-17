import { combineLatest, Observable } from 'rxjs';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { Component, Input, OnInit, OnChanges, ViewChild, OnDestroy } from '@angular/core';
import { Tier, WbsNode, WbsTreeFilter } from '@hcworkspace/data-models/estimate-models';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { BehaviorSubject } from 'rxjs';
import {
  createColumnOptions,
  createGridOptions,
  MEPGridComponent,
  MEPGridOptions,
  createRequiredRule,
  createCustomRule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { map, switchMap, take, takeWhile } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-manage-work-breakdowns',
  templateUrl: './manage-work-breakdowns.component.html',
  styleUrls: ['./manage-work-breakdowns.component.scss'],
})
export class ManageWorkBreakdownsComponent implements OnInit, OnChanges, OnDestroy {
  @Input() isSliderOpened: boolean;
  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  tagName = createColumnOptions({
    dataField: 'nodeName',
    cssClass: 'read-only-cell',
    caption: this.translocoService.translate('workBreakdownStructure.tagName'),
    allowEditing: true,
    validationRules: [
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
    ],
  });

  gridOptions: MEPGridOptions = createGridOptions({
    columns: [this.tagName],
  });

  customerForestId: string;
  isAlive = true;
  isWbsUpdateInProgress$: Observable<boolean>;
  dataSource: DataSource;
  selectedItemKeys: string[] = [];
  nodesToBeDeleted: WbsNode[] = [];
  nodesToBeAdded: WbsNode[] = [];
  nodesToBeUpdated: WbsNode[] = [];
  regionIndustryReferenceTreeId: string;
  activeWbsNodes: WbsNode[];
  deletedWbsNodes: WbsNode[];
  isNewRowValid = true;
  lastUsedNode: WbsNode;
  toolbarItems: MEPToolbarItem[];
  defaultNodeCopies: WbsNode[];

  private isDeleteButtonEnabledSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isDeleteButtonEnabled$ = this.isDeleteButtonEnabledSource.asObservable();

  constructor(
    private wbsFacade: WbsFacade,
    private wbsStateService: WbsStateService,
    private translocoService: TranslocoService
  ) {
    this.isWbsUpdateInProgress$ = this.wbsFacade.isWbsUpdateInProgress$;
  }

  ngOnInit() {
    this.updateDataSource();
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'row';
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.paging.enabled = true;
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.onRowRemoved = () => this.onRowRemoved();
    this.gridOptions.onRowValidating = (event: { isValid: boolean }) => this.onRowValidating(event);
    this.gridOptions.onSaving = (event: { changes?: any[] }) => this.onSavingWbs(event);
    this.gridOptions.onEditCanceled = () => this.onEditCanceled();
    this.wbsFacade.customerForestId$.pipe(take(1)).subscribe((customerForestId) => {
      this.customerForestId = customerForestId;
    });

    //until tree ids are set on the estimate, the tree id will be selected from wbs reference data trees using the region, industry, tier and tree name (Pro is set to WorkBreakdown4 tree name as default)
    //TODO: HON-11026 - once the tree ids are set on the estimate, we should get the tree id/ids from the estimate => in this way we don't have to use the selector getWbsReferenceData as we already have the trees on the estimate
    combineLatest([
      this.wbsStateService.estimateRegion$,
      this.wbsStateService.estimateIndustry$,
      this.wbsStateService.featureProWBS$,
      this.wbsStateService.featureProFixedWBS$,
    ])
      .pipe(
        switchMap(([region, industry, featureProWBS, featureProFixedWBS]) => {
          let tier = Tier.Base;
          let treeName = 'Work Breakdown';

          if (featureProWBS && featureProFixedWBS) {
            tier = Tier.Pro;
            treeName = 'WorkBreakdown4';
          }
          const wbsTreeFilter: WbsTreeFilter = {
            region: region,
            industry: industry,
            tier: tier,
            treeName: treeName,
          };

          return this.wbsFacade.getWbsReferenceData(wbsTreeFilter).pipe(map((referenceTree) => referenceTree?.treeId));
        })
      )
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((treeId) => {
        this.regionIndustryReferenceTreeId = treeId;
      });

    this.wbsFacade.deletedWbsNodes$.pipe(takeWhile(() => this.isAlive)).subscribe((deletedWbsNodes) => {
      this.deletedWbsNodes = cloneDeep(deletedWbsNodes);
    });

    this.wbsFacade.lastUsedNode$.pipe(takeWhile(() => this.isAlive)).subscribe((lastUsedNode) => {
      this.lastUsedNode = lastUsedNode;
    });

    this.toolbarItems = [
      {
        location: 'after',
        template: 'addAction',
        tooltipText: this.translocoService.translate('workBreakdownStructure.addTag'),
      },
      {
        location: 'after',
        template: 'deleteAction',
        tooltipText: this.translocoService.translate('workBreakdownStructure.deleteTag'),
        disableItem$: this.isDeleteButtonEnabled$.pipe(map((isDeleteButtonEnabled) => !isDeleteButtonEnabled)),
      },
    ] as MEPToolbarItem[];

    this.wbsFacade.defaultNodeCopies$.pipe(takeWhile(() => this.isAlive)).subscribe((defaultNodeCopies) => {
      this.defaultNodeCopies = cloneDeep(defaultNodeCopies);
    });
  }

  ngOnChanges() {
    this.updateDataSource();
  }

  deleteSelectedNode() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    const selectedRowIndex = dxGridInstance.getRowIndexByKey(this.selectedItemKeys[0]);

    const selectedRowsData = dxGridInstance.getSelectedRowsData();
    const selectedNode: WbsNode = selectedRowsData[0];

    const newNodeIndex = this.nodesToBeAdded.findIndex((node) => node.nodeName === selectedNode.nodeName);
    if (newNodeIndex !== -1) {
      this.nodesToBeAdded.splice(newNodeIndex, 1);
    } else if (selectedNode.forestId === this.customerForestId) {
      selectedNode.deleted = true;
      this.nodesToBeDeleted.push(selectedNode);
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

      this.nodesToBeDeleted.push(defaultNode);
    }

    dxGridInstance.deleteRow(selectedRowIndex);
    this.selectedItemKeys = [];
  }

  onActionItemClicked(action: string) {
    switch (action) {
      case 'add': {
        this.onAddNode();
        break;
      }
      case 'delete': {
        this.deleteSelectedNode();
        break;
      }
      default: {
        break;
      }
    }
  }

  onAddNode() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    dxGridInstance.addRow();
  }

  onCancel() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    if (dxGridInstance.hasEditData()) {
      dxGridInstance.cancelEditData();
    }

    this.resetNodesList();
    this.wbsFacade.toggleManageWbsSlider(false);
  }

  onEditCanceled() {
    this.isNewRowValid = true;
  }

  onRowRemoved() {
    this.isDeleteButtonEnabledSource.next(false);
  }

  onRowValidating(event: { isValid: boolean }) {
    if (event.isValid) {
      this.isNewRowValid = true;
    } else {
      this.isNewRowValid = false;
    }
  }

  onSave() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    if (dxGridInstance.hasEditData()) {
      dxGridInstance.saveEditData().then((result) => {
        this.sendBulkUpdates();
      });
    } else {
      this.sendBulkUpdates();
    }
  }

  onSavingWbs(event: { changes?: any[] }) {
    //the insert case handles both creation of a new node and reactivation of an existing deleted node
    if (event.changes[0].type === 'insert') {
      const nodeName = event.changes[0].data.nodeName.trim();
      const nodeMarkedForDeleteIndex = this.nodesToBeDeleted.findIndex((node) => node.nodeName === nodeName);

      if (nodeMarkedForDeleteIndex !== -1) {
        //in case the node is a deleted one in the current session, set the orginal details for the grid element of the node
        //for a default node copy, the original details will have to be set from the default node and not the copy
        const deletedNode = this.nodesToBeDeleted[nodeMarkedForDeleteIndex];
        event.changes[0].data =
          deletedNode.isDefaultNodeCopy === true
            ? this.activeWbsNodes.find((item) => item.id === deletedNode.id)
            : deletedNode;
        this.nodesToBeDeleted.splice(nodeMarkedForDeleteIndex, 1);
      } else {
        let newNode: WbsNode;
        //Check if the node being inserted was either a deleted customer node or a deleted default node.
        //If it is then it is a node to be reactivated so set it to deleted=false otherwise it is a completely new node.
        const nodeForReactivation =
          this.deletedWbsNodes.find((node) => node.nodeName === nodeName) ||
          this.defaultNodeCopies.find((node) => node.nodeName === nodeName && node.deleted === true);
        if (nodeForReactivation != null) {
          newNode = { ...nodeForReactivation };
          newNode.deleted = false;
        } else {
          newNode = {
            id: event.changes[0].data.id,
            nodeName: nodeName,
            forestId: this.customerForestId,
            treeId: this.regionIndustryReferenceTreeId,
            deleted: false,
          };
        }
        this.nodesToBeAdded.push(newNode);
      }
    }
  }

  onSelectionChanged(event) {
    if (event?.selectedRowKeys?.length > 0) {
      this.selectedItemKeys = event.selectedRowKeys;
      this.isDeleteButtonEnabledSource.next(true);

      const dxGridInstance = this.mepGrid.dxGrid.instance;
      if (dxGridInstance.hasEditData()) {
        dxGridInstance.cancelEditData();
      }
    }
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

  validateExistingWbs(options: { data?: any; value: string }) {
    const nodeNameTrimed = options.value.replace(/\s{2,}/g, ' ').trim();
    //filter nodes which were deleted in the same session, inlcuding default nodes which were deleted in the same session (default deleted node is identified using the copy of the default node in the customer tree)
    const activeNodes = this.activeWbsNodes.filter(
      (node) => !this.nodesToBeDeleted.some((deletedNode) => deletedNode.id === node.id)
    );
    const availableNodeIndex = [...activeNodes, ...this.nodesToBeAdded].findIndex(
      (node) => node.nodeName === nodeNameTrimed
    );

    if (availableNodeIndex !== -1) {
      return false;
    }
    return true;
  }

  private resetNodesList() {
    this.nodesToBeDeleted = [];
    this.nodesToBeAdded = [];
    this.nodesToBeUpdated = [];
  }

  private sendBulkUpdates() {
    if (this.isNewRowValid) {
      this.nodesToBeUpdated = [...this.nodesToBeAdded, ...this.nodesToBeDeleted];
      const selectedNodeMarkedForDelete = this.nodesToBeUpdated.findIndex(
        (node) => node.nodeName === this.lastUsedNode?.nodeName
      );

      if (selectedNodeMarkedForDelete !== -1) {
        this.wbsFacade.resetLastUserWbsNode();
      }
      this.wbsFacade.bulkUpdateNodes(this.nodesToBeUpdated, this.customerForestId, this.regionIndustryReferenceTreeId);
      this.resetNodesList();
    }
  }
  ngOnDestroy() {
    this.isAlive = false;
    this.wbsFacade.toggleManageWbsSlider(false);
  }
}
