import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { map, switchMap, take, takeUntil } from 'rxjs/operators';
import { WbsSelectionGridColumnDefinition } from '../configuration/wbs-selection-grid-column-definition';
import { WbsNode, WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { DxDropDownBoxComponent } from 'devextreme-angular';
import { AbstractControl, FormGroup, FormControl } from '@angular/forms';
import { combineLatest, BehaviorSubject, Subject } from 'rxjs';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'mep-wbs-extended-selection',
  templateUrl: './wbs-extended-selection.component.html',
  styleUrls: ['./wbs-extended-selection.component.scss'],
  providers: [WbsSelectionGridColumnDefinition],
})
export class WbsExtendedSelectionComponent implements OnInit, OnDestroy {
  @Input() items: WbsNode[]; //used to display a specific list of items
  @Input() isSimpleMode = false;
  @Input() selectedItems: WbsNode[];
  @Input() form: FormGroup = null;
  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;

  @Output() itemSelected = new EventEmitter();

  @ViewChild(DxDropDownBoxComponent) dxDropdownBox: DxDropDownBoxComponent;
  gridOptions: MEPGridOptions = createGridOptions({
    columns: [this.columnDefinitions.nodeName, this.columnDefinitions.categoryName],
    showColumnHeaders: false,
    showColumnLines: false,
    showBorders: false,
    grouping: {
      expandMode: 'rowClick',
    },
  });
  private readonly unsubscribe$ = new Subject<void>();
  dataSource: DataSource;
  activeWbsNodesExtended: WbsNodeExtended[];
  selectedNodesExtended: WbsNodeExtended[] = [];
  selectedNodesKeys: string[] = [];
  isRepaint = false;
  openDropDown: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isDropDownOpened$ = this.openDropDown.asObservable();
  isManageWbsVisible = false;

  constructor(
    private translocoService: TranslocoService,
    private wbsFacade: WbsFacade,
    private columnDefinitions: WbsSelectionGridColumnDefinition,
    private wbsStateService: WbsStateService
  ) {}

  ngOnInit() {
    const categoryColumn = this.gridOptions.columns.find((col) => {
      return col.dataField === this.columnDefinitions.categoryName.dataField;
    });
    if (this.isSimpleMode) {
      categoryColumn.allowGrouping = false;
      categoryColumn.groupIndex = -1;
    }

    this.wbsFacade.lastUsedWorkBreakdowns$.pipe(take(1)).subscribe((items) => {
      //if the selectedItems input is not defined,the lastUsedWorkBreakdowns from state will be used
      if (this.selectedItems == null && !this.isSimpleMode) {
        this.selectedItems = items;
      }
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
      })
    );

    combineLatest([wbsTreeList$, this.wbsFacade.customerWbsNodes$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([wbsTreeList, customerWbsNodes]) => {
        this.activeWbsNodesExtended = this.items
          ? this.mapToExtendedNodes(wbsTreeList, this.items)
          : this.mapToExtendedNodes(wbsTreeList, customerWbsNodes);
        this.setSelectedNodes(this.activeWbsNodesExtended);
        this.updateDataSource();
        if (!this.isSimpleMode) {
          this.initWbsFormControls(wbsTreeList.map((tree) => tree.name));
        }
      });

    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.selection.showRowSelector = false;
    this.gridOptions.onRowClick = this.onRowClick;
    this.gridOptions.onRowPrepared = this.onRowPrepared;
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

    this.wbsFacade.isManageWbsSliderOpened$.pipe(takeUntil(this.unsubscribe$)).subscribe((isManageWbsSliderOpen) => {
      this.isManageWbsVisible = isManageWbsSliderOpen;
    });
    this.gridOptions.filterRow.visible = true;
  }

  updateDataSource() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [...this.activeWbsNodesExtended],
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }

  private mapToExtendedNodes(estimateTrees: WorkBreakdownTree[], nodes: WbsNode[]) {
    return nodes.map((node) => {
      const treeInfo = estimateTrees.find((tree) => tree.id === node.treeId);
      const nodeExtended: WbsNodeExtended = {
        id: node.id,
        nodeName: node.nodeName,
        treeId: node.treeId,
        forestId: node.forestId,
        treeName: treeInfo?.name,
        color: treeInfo?.color,
        isSelected: this.selectedNodesExtended.some((selectedItem) => selectedItem.id === node.id),
      };

      return nodeExtended;
    });
  }

  onDropDownBoxOpened(e) {
    //add a specific css class to set padding to 0 for content element and parentElement - this is a devextreme property
    e.component.content().parentElement.parentElement?.classList.add('wbs-overlay-class');

    if (!this.isRepaint) {
      this.dxDropdownBox.instance.close();
      this.dxDropdownBox.instance.open();
      this.isRepaint = true;
    }
    this.openDropDown.next(true);
  }

  onManageWbsClicked() {
    this.openDropDown.next(false);
    this.wbsFacade.toggleManageWbsSlider(true);
  }

  onRowClick = (event) => {
    if (event && event.data && event.rowType === 'data') {
      const selectedWbsNode: WbsNodeExtended = event.data as WbsNodeExtended;

      //same node selection
      const sameNodeSelectionIndex = this.selectedNodesExtended.findIndex(
        (node: WbsNodeExtended) => node.treeId === selectedWbsNode.treeId && node.id === selectedWbsNode.id
      );
      //keep the same node selected and close the dropdown
      if (sameNodeSelectionIndex >= 0) {
        this.openDropDown.next(false);
        return;
      }

      //node selected in the same tree
      const nodeFromSameTree = this.selectedNodesExtended.find(
        (node: WbsNodeExtended) => node.treeId === selectedWbsNode.treeId
      );
      //uncheck node selected in the same tree
      if (nodeFromSameTree !== undefined) {
        nodeFromSameTree.isSelected = false;
        const check = this.selectedNodesExtended.indexOf(nodeFromSameTree);
        this.selectedNodesExtended.splice(check, 1);
      }

      //new node selection
      selectedWbsNode.isSelected = true;
      this.selectedNodesExtended.push(selectedWbsNode);

      this.selectedNodesExtended = this.sortSelectedNodesExtended();

      this.selectedNodesKeys = this.getSelectedNodeKeys();
      this.openDropDown.next(false);

      //wbs form controls are set only in sliders, when isSimpleMode is false
      if (!this.isSimpleMode) {
        this.setWbsFormControls(selectedWbsNode);
      }
    }
  };

  onValueChanged($event: any) {
    if (this.isSimpleMode) {
      this.itemSelected.emit($event);
    }
  }

  getSelectedNodeKeys() {
    return this.selectedNodesExtended.map((element) => element.id);
  }

  sortSelectedNodesExtended() {
    return this.selectedNodesExtended.sort((a, b) =>
      this.getTranslatedTreeName(a.treeName).localeCompare(this.getTranslatedTreeName(b.treeName))
    );
  }

  onRowPrepared = (e) => {
    if (!this.isSimpleMode) {
      // Dynamically add a colored row border based on the color of the tree, for all rows of type 'data'
      if (e && e.data && e.rowType === 'data') {
        e.cells[0].cellElement.style.borderLeft = '4px solid';
        e.cells[0].cellElement.style.borderLeftColor = e.data.color;
      }
    }
  };

  onSelectedNodeRemoval(removedNode: WbsNodeExtended) {
    removedNode.isSelected = false; //set as false, so the checkbox is removed

    const removedNodeIndex = this.selectedNodesExtended.findIndex((node) => node.id === removedNode.id);
    if (removedNodeIndex >= 0) {
      this.selectedNodesExtended.splice(removedNodeIndex, 1);

      //update the selected values keys
      this.dxDropdownBox.value = this.getSelectedNodeKeys();
    }
    this.removeWbsFormControls(removedNode);
  }

  //set selected nodes from active nodes list
  private setSelectedNodes(nodesExtended: WbsNodeExtended[]) {
    // set isSelected = true for the selectedItems input
    if (this.selectedItems?.length > 0) {
      nodesExtended.forEach((node) => {
        const isSelectedTag = this.selectedItems.some((selectedItem) => selectedItem.id === node.id);
        if (isSelectedTag) {
          node.isSelected = true;
        }
      });
      // reset list because we have to mark the selectedItems as selected just the first time this method is called
      this.selectedItems = [];
    }

    this.selectedNodesExtended = nodesExtended.filter((node) => node.isSelected === true);
    this.selectedNodesExtended = this.sortSelectedNodesExtended();
    this.selectedNodesKeys = this.getSelectedNodeKeys();

    //set wbs form controls for each selected nodes, when isSimpleMode is false
    if (!this.isSimpleMode && this.selectedNodesExtended.length > 0) {
      this.selectedNodesExtended.forEach((selectItem) => this.setWbsFormControls(selectItem));
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  //initialize form controls for workBreakdowns
  private initWbsFormControls(trees: string[]) {
    if (this.form != null) {
      const formGroup: FormGroup = this.form.controls['workBreakdowns'] as FormGroup;
      trees.forEach((tree) => {
        const formControl: AbstractControl = formGroup.controls[tree];
        if (formControl != null) {
          const isNodeRemoved =
            this.activeWbsNodesExtended.find((item) => item.id === (formControl.value as WbsNodeExtended).id) == null
              ? true
              : false;
          if (isNodeRemoved) {
            formGroup.removeControl(tree);
          }
        }
      });
    }
  }

  private removeWbsFormControls(selectedWbsNode: WbsNodeExtended) {
    const formGroup: FormGroup = this.form.controls['workBreakdowns'] as FormGroup;
    const isWbsControlDefined = formGroup.controls[selectedWbsNode.treeName] != null ? true : false;

    if (isWbsControlDefined) {
      formGroup.removeControl(selectedWbsNode.treeName);
    }
  }

  //set or add form controls for workBreakdowns
  private setWbsFormControls(selectedWbsNode: WbsNodeExtended) {
    const formGroup: FormGroup = this.form.controls['workBreakdowns'] as FormGroup;
    const isWbsControlDefined = formGroup.controls[selectedWbsNode.treeName] != null ? true : false;

    if (isWbsControlDefined) {
      formGroup.setControl(selectedWbsNode.treeName, new FormControl(selectedWbsNode));
    } else {
      formGroup.addControl(selectedWbsNode.treeName, new FormControl(selectedWbsNode));
    }
  }

  private getTranslatedTreeName(treeName: string) {
    return this.translocoService.translate('workBreakdownStructure.treeNames.' + treeName);
  }
}
