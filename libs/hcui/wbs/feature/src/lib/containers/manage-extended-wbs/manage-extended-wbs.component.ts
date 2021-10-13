import { Component, Input, OnInit } from '@angular/core';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { take } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import { Guid } from 'guid-typescript';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { TranslocoService } from '@ngneat/transloco';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ManageExtendedWbsGridColumnDefinition } from '../../components/configuration/manage-extended-wbs-grid-column-definition';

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

  activeWbsNodes: WbsNode[];
  dataSource: DataSource;
  wbsTreeList: WorkBreakdownTree[];

  constructor(
    private translocoService: TranslocoService,
    private wbsFacade: WbsFacade,
    private wbsStateService: WbsStateService,
    private columnDefinitions: ManageExtendedWbsGridColumnDefinition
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
  }

  updateDataSource() {
    this.wbsFacade.customerWbsNodes$.pipe(take(1)).subscribe((customerWbsNodes) => {
      this.activeWbsNodes = cloneDeep(customerWbsNodes);
    });

    this.wbsStateService.estimateWbsTreeList$.pipe(take(1)).subscribe((wbsTreeList) => {
      this.wbsTreeList = wbsTreeList;
    });

    if (this.wbsTreeList != undefined) {
      const emptyCategories = this.wbsTreeList.filter((x) => !this.activeWbsNodes.find((tree) => x.id === tree.treeId));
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
    }

    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [...this.activeWbsNodes],
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }

  onCancel() {
    this.wbsFacade.toggleManageWbsSlider(false);
  }

  ngOnChanges() {
    this.updateDataSource();
  }
}
