import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { take } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import { WbsSelectionGridColumnDefinition } from '../configuration/wbs-selection-grid-column-definition';
import { WbsNode, WbsNodeTreeInfo, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-wbs-extended-selection',
  templateUrl: './wbs-extended-selection.component.html',
  styleUrls: ['./wbs-extended-selection.component.scss'],
  providers: [WbsSelectionGridColumnDefinition],
})
export class WbsExtendedSelectionComponent implements OnInit {
  @Output() onManageWbsOptionClicked = new EventEmitter();

  gridOptions: MEPGridOptions = createGridOptions({
    columns: [this.columnDefinitions.nodeName, this.columnDefinitions.categoryName],
    showColumnHeaders: false,
    showColumnLines: false,
    showBorders: false,
    grouping: {
      expandMode: 'rowClick',
    },
  });

  dataSource: DataSource;
  activeWbsNodes: WbsNode[];
  selectedNodes: WbsNodeTreeInfo[] = [];
  isDropDownOpened = false;
  wbsTreeList: WorkBreakdownTree[];
  selectedNodesKeys: string[] = [];

  constructor(
    private translocoService: TranslocoService,
    private wbsFacade: WbsFacade,
    private columnDefinitions: WbsSelectionGridColumnDefinition,
    private wbsStateService: WbsStateService
  ) {}

  ngOnInit() {
    this.updateDataSource();
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.selection.showRowSelector = false;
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

    this.wbsStateService.estimateWbsTreeList$.pipe(take(1)).subscribe((wbsTreeList) => {
      this.wbsTreeList = wbsTreeList;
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

  onDropDownBoxOpened(e) {
    //set padding to 0 for content element and parentElement - this is a devextreme property
    const contentElement = e.component.content();
    contentElement.style.padding = '0';
    contentElement.parentElement.style.padding = 0;
    this.isDropDownOpened = true;
  }

  onRowClick = (event) => {
    if (event?.data && event?.rowType === 'data') {
      const selectedWbsNode: WbsNode = event.data as WbsNode;
      const treeInfo = this.wbsTreeList.find((tree) => tree.id === selectedWbsNode.treeId);

      selectedWbsNode.isSelected = !selectedWbsNode.isSelected;

      const selectedNode: WbsNodeTreeInfo = {
        id: selectedWbsNode.id,
        nodeName: selectedWbsNode.nodeName,
        treeId: selectedWbsNode.treeId,
        forestId: selectedWbsNode.forestId,
        isSelected: selectedWbsNode.isSelected,
        treeName: treeInfo?.name,
        color: treeInfo?.color,
      };

      const nodeFromSameTree = this.selectedNodes.find((node: WbsNodeTreeInfo) => node.treeId === selectedNode.treeId);

      if (nodeFromSameTree !== undefined) {
        nodeFromSameTree.isSelected = false;
        const check = this.selectedNodes.indexOf(nodeFromSameTree);
        this.selectedNodes.splice(check, 1);
      }

      if (selectedNode.isSelected) {
        this.selectedNodes.push(selectedNode);
      }

      this.selectedNodes = this.selectedNodes.sort((a, b) =>
        a.treeName < b.treeName ? -1 : a.treeName > b.treeName ? 1 : 0
      );
    }
    this.isDropDownOpened = false;
  };

  onManageWbsClicked() {
    this.isDropDownOpened = false;
    this.onManageWbsOptionClicked.emit();
  }

  // onRowClick = (event) => {
  //   if (event?.data && event?.rowType === 'data') {
  //     const selectedWbsNode: WbsNode = event.data as WbsNode;

  //     selectedWbsNode.isSelected = !selectedWbsNode.isSelected;

  //     const nodeFromSameTree = this.selectedNodes.find((node) => node.treeId === selectedWbsNode.treeId);

  //     if (nodeFromSameTree !== undefined) {
  //       nodeFromSameTree.isSelected = false;
  //       const check = this.selectedNodes.indexOf(nodeFromSameTree);
  //       this.selectedNodes.splice(check, 1);
  //     }

  //     if (selectedWbsNode.isSelected) {
  //       this.selectedNodes.push(selectedWbsNode);
  //     }
  //     this.selectedNodesKeys = this.selectedNodes.map((element) => element.id);
  //   }
  //   this.isDropDownOpened = false;
  // };
}
