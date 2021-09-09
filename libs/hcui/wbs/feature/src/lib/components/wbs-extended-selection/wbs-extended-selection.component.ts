import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import {
  createColumnOptions,
  createGridOptions,
  MEPGridComponent,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { DxTreeViewComponent } from 'devextreme-angular';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { take } from 'rxjs/operators';
import { WbsExtendedCellTemplateComponent } from '../templates/wbs-extended-cell-template/wbs-extended-cell-template.component';
import { WbsExtendedGroupingCellTemplateComponent } from '../templates/wbs-extended-grouping-cell-template/wbs-extended-grouping-cell-template.component';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'mep-wbs-extended-selection',
  templateUrl: './wbs-extended-selection.component.html',
  styleUrls: ['./wbs-extended-selection.component.scss'],
})
export class WbsExtendedSelectionComponent implements OnInit {
  @ViewChild(DxTreeViewComponent, { static: false }) treeView;

  selectedNodesNames: string[] = [];
  selectedNodes: WbsNode[] = [];
  categoryName = createColumnOptions({
    dataField: 'treeId',
    cssClass: 'read-only-cell',
    allowGrouping: true,
    groupIndex: 0,
    visible: true,
    sortOrder: 'asc',
    customGroupCellTemplate: {
      templateName: 'customGroupCellTemplate',
      component: WbsExtendedGroupingCellTemplateComponent,
    },
  });

  nodeName = createColumnOptions({
    dataField: 'nodeName',
    cssClass: 'read-only-cell',
    customCellTemplate: {
      templateName: 'workBreakdownProTemplate',
      component: WbsExtendedCellTemplateComponent,
    },
    allowFiltering: true,
    sortOrder: 'asc',
  });

  gridOptions: MEPGridOptions = createGridOptions({
    columns: [this.nodeName, this.categoryName],
    showColumnHeaders: false,
  });

  dataSource: DataSource;
  selectedItemKeys: string[] = [];
  isDropDownOpened = false;
  activeWbsNodes: WbsNode[];

  constructor(private translocoService: TranslocoService, private wbsFacade: WbsFacade) {}

  ngOnInit() {
    this.updateDataSource();
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'row';
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.selection.showRowSelector = false;
    this.gridOptions.onRowPrepared = (event) => this.onRowPrepared(event);
    this.gridOptions.onRowClick = this.onRowClick;
    this.gridOptions.filterRow = {
      visible: true,
      resetOperationText: this.translocoService.translate('estimateTakeoff.grid.options.reset'),
      operationDescriptions: {
        between: this.translocoService.translate('estimateTakeoff.grid.options.between'),
        contains: this.translocoService.translate('estimateTakeoff.grid.options.contains'),
        endsWith: this.translocoService.translate('estimateTakeoff.grid.options.endsWith'),
        equal: this.translocoService.translate('estimateTakeoff.grid.options.equals'),
        greaterThan: this.translocoService.translate('estimateTakeoff.grid.options.greaterThan'),
        greaterThanOrEqual: this.translocoService.translate('estimateTakeoff.grid.options.greaterThanOrEqual'),
        lessThan: this.translocoService.translate('estimateTakeoff.grid.options.lessThan'),
        lessThanOrEqual: this.translocoService.translate('estimateTakeoff.grid.options.lessThanOrEqual'),
        notContains: this.translocoService.translate('estimateTakeoff.grid.options.notContains'),
        notEqual: this.translocoService.translate('estimateTakeoff.grid.options.notEquals'),
        startsWith: this.translocoService.translate('estimateTakeoff.grid.options.startsWith'),
      },
      showAllText: '(' + this.translocoService.translate('allText') + ')',
    };
  }

  onRowClick = (event) => {
    if (event?.data && event?.rowType === 'data') {
      const selectedNode: WbsNode = event.data as WbsNode;
      selectedNode.selected = !selectedNode.selected;

      const nodeFromSameTree = this.selectedNodes.find((node: WbsNode) => node.treeId === selectedNode.treeId);

      if (nodeFromSameTree != undefined) {
        nodeFromSameTree.selected = false;
        const check = this.selectedNodes.indexOf(nodeFromSameTree);
        this.selectedNodes.splice(check, 1);
      }

      if (selectedNode.selected) {
        this.selectedNodes.push(selectedNode);
      } else {
        const node = this.selectedNodes.find((node: WbsNode) => node.id === selectedNode.id);
        if (node != undefined) {
          const check = this.selectedNodes.indexOf(node);
          this.selectedNodes.splice(check, 1);
        }
      }
      this.selectedNodesNames = this.selectedNodes.map((element) => element.nodeName).sort();
    }
  };

  onRowPrepared(event) {
    if (event.rowType == 'data') {
      event.rowElement.style.backgroundColor = event.data.color;
      event.rowElement.className = event.rowElement.className.replace('dx-row-alt', '');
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

  onDropDownBoxValueChanged(e) {
    if (e.value == null || e.value.length === 0) {
      this.selectedNodes.forEach((node) => {
        node.selected = false;
      });
      this.selectedNodes = [];
      this.updateSelection(this.treeView && this.treeView.instance);
    } else if (e.previousValue) {
      if (!e.value.every((v, i) => v === e.previousValue[i])) {
        this.updateSelection(this.treeView && this.treeView.instance);
      }
    }
    this.isDropDownOpened = false;
  }

  onDropDownBoxOpened(e) {
    this.isDropDownOpened = true;
  }

  updateSelection(treeView) {
    if (!treeView) return;

    if (this.selectedNodes == undefined || this.selectedNodes.length === 0) {
      treeView.unselectAll();
    }

    if (this.selectedNodes) {
      treeView.unselectAll();
      this.selectedNodes.forEach(
        function (value) {
          treeView.selectItem(value);
        }.bind(this)
      );
    }
  }
}
