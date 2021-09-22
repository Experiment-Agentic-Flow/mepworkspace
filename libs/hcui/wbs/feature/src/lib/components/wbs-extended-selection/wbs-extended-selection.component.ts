import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { take } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import { WbsSelectionGridColumnDefinition } from '../configuration/wbs-selection-grid-column-definition';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-wbs-extended-selection',
  templateUrl: './wbs-extended-selection.component.html',
  styleUrls: ['./wbs-extended-selection.component.scss'],
  providers: [WbsSelectionGridColumnDefinition],
})
export class WbsExtendedSelectionComponent implements OnInit {
  @Input() items: WbsNode[]; //comm to explain usage
  @Input() isSimpleMode = false;

  @Output() onManageWbsOptionClicked = new EventEmitter();
  @Output() itemSelected = new EventEmitter();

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
  isDropDownOpened = false;
  selectedNodes: WbsNode[] = [];
  selectedNodesKeys: string[] = [];

  constructor(
    private translocoService: TranslocoService,
    private wbsFacade: WbsFacade,
    private columnDefinitions: WbsSelectionGridColumnDefinition
  ) {}

  ngOnInit() {
    const categoryColumn = this.gridOptions.columns.find((col) => {
      return col.dataField === this.columnDefinitions.categoryName.dataField;
    });
    if (this.isSimpleMode) {
      categoryColumn.allowGrouping = !this.isSimpleMode;
      categoryColumn.groupIndex = -1;
    }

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
  }

  updateDataSource() {
    this.wbsFacade.customerWbsNodes$.pipe(take(1)).subscribe((customerWbsNodes) => {
      this.activeWbsNodes = cloneDeep(customerWbsNodes);
    });

    let itemsToDisplay = this.activeWbsNodes; //change to isLoadByCategory?
    if (this.items) {
      itemsToDisplay = this.items;
    }
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [...itemsToDisplay],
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

  onManageWbsClicked() {
    this.isDropDownOpened = false;
    this.onManageWbsOptionClicked.emit();
  }

  onRowClick = (event) => {
    if (event?.data && event?.rowType === 'data') {
      const selectedWbsNode: WbsNode = event.data as WbsNode;

      selectedWbsNode.isSelected = !selectedWbsNode.isSelected;

      const nodeFromSameTree = this.selectedNodes.find((node) => node.treeId === selectedWbsNode.treeId);

      if (nodeFromSameTree !== undefined) {
        nodeFromSameTree.isSelected = false;
        const check = this.selectedNodes.indexOf(nodeFromSameTree);
        this.selectedNodes.splice(check, 1);
      }

      if (selectedWbsNode.isSelected) {
        this.selectedNodes.push(selectedWbsNode);
      }
      this.selectedNodesKeys = this.selectedNodes.map((element) => element.id);
    }
    this.isDropDownOpened = false;
  };

  onValueChanged($event: any) {
    if (this.isSimpleMode) {
      this.itemSelected.emit($event);
    }
  }
}
