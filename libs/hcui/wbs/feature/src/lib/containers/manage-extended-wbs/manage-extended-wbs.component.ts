import { Component, Input, OnChanges, OnDestroy, OnInit } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { take } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { createExtensionMethods, createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ManageExtendedWbsGridColumnDefinition } from '../../components/configuration/manage-extended-wbs-grid-column-definition';

@Component({
  selector: 'mep-manage-extended-wbs',
  templateUrl: './manage-extended-wbs.component.html',
  styleUrls: ['./manage-extended-wbs.component.scss'],
  providers: [ManageExtendedWbsGridColumnDefinition],
})
export class ManageExtendedWbsComponent implements OnInit, OnChanges, OnDestroy {
  @Input() isSliderOpened: boolean;
  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;

  activeWbsNodes: WbsNode[];
  dataSource: DataSource;
  newItem: any;
  customerForestId: string;
  regionIndustryReferenceTreeId: any;
  isNewRowValid: boolean = true;

  constructor(
    private wbsFacade: WbsFacade,
    private columnDefinitions: ManageExtendedWbsGridColumnDefinition
  ) {}

  gridOptions: MEPGridOptions = createGridOptions({
    columns: [this.columnDefinitions.tagName, this.columnDefinitions.category],
  });

  ngOnInit() {
    this.updateDataSource();
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.allowUpdating = true;
    this.gridOptions.paging.enabled = true;
    this.gridOptions.grouping.autoExpandAll = true;
    this.gridOptions.onEditorPreparing = this.onEditorPreparing;
    this.gridOptions.onRowValidating = this.onRowValidating;

    this.gridOptions.extensionMethods = createExtensionMethods({
      loadCellLookupData: this.submitNewRow,
    });

    this.wbsFacade.customerForestId$.pipe(take(1)).subscribe((customerForestId) => {
      this.customerForestId = customerForestId;
    });
  }

  onRowValidating = (e) => {
    
  }

  onEditorPreparing = (e) => {
    console.log(e, "2");
      if(e.dataField === 'nodeName' && e.row.data.isNewNode) {
      setTimeout(function() {  
          e.editorElement.focus()  
      }, 100);
      e.readOnly = true;
      e.editorOptions.placeholder = "Add tag";
    }
  }

  submitNewRow = (cell: any) => {
    return this.addRow(cell);
  };

  addRow(cell) {
    const cellInfo = cell.data;
    const node: WbsNode = {
      forestId: cellInfo.forestId,
      id: cellInfo.id,
      nodeName: cellInfo.nodeName,
      treeId: cellInfo.treeId
    };
    const validWbs = this.validateWbs(node);

    if(validWbs.isEmptyTag || validWbs.isExistingWbs) {
      return {
        wbsValid: validWbs,
      }
    } else {
      console.log("send data");
      //this.createNode(node);
    }
  }

  validateWbs(nodeToBeAdded: WbsNode) {
    const nodeNameTrimed = nodeToBeAdded.nodeName.replace(/\s{2,}/g, ' ').trim();
    const validWbs = {
      isEmptyTag: false,
      isExistingWbs: false
    };
    
    const activeNodes = this.activeWbsNodes;
    const availableNodeIndex = [...activeNodes, nodeToBeAdded].findIndex(
      (node) => node.nodeName === nodeNameTrimed
    );

    if (availableNodeIndex !== -1) {
      validWbs.isExistingWbs = true;
    } else if(!nodeNameTrimed) {
      validWbs.isEmptyTag = true;
    }

    return validWbs;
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

  private createNode(node: WbsNode) {
    this.wbsFacade.bulkUpdateNodes([node], this.customerForestId, node.treeId);
    this.updateDataSource();
  }

  onCancel() {
    this.wbsFacade.toggleManageWbsSlider(false);
  }
  
  ngOnChanges() {
    this.updateDataSource();
  }

  ngOnDestroy() {
    this.wbsFacade.toggleManageWbsSlider(false);
  }
}
