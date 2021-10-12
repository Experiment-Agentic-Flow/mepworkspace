import { Component, Input, OnChanges, OnDestroy, OnInit } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { take } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ManageExtendedWbsGridColumnDefinition } from '../../components/configuration/manage-extended-wbs-grid-column-definition';
import { createRequiredRule, createCustomRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { CustomRule, RequiredRule } from 'devextreme/ui/validation_engine';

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
    private translocoService: TranslocoService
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
    //this.gridOptions.onEditorPreparing = this.onEditorPreparing;

    this.gridOptions.columns[0].validationRules = this.validationRules;

    this.wbsFacade.customerForestId$.pipe(take(1)).subscribe((customerForestId) => {
      this.customerForestId = customerForestId;
    });
  }

  onEditorPreparing = (e) => {
      if(e.dataField === 'nodeName' && e.row.data.isNewNode) {
      setTimeout(function() {  
          e.editorElement.focus()  
      }, 100);
      e.editorOptions.placeholder = "Add tag";
    }
  }

  validateExistingWbs(options: { data?: any; value: string }) {
    console.log(options, "options");
    const nodeToBeAdded: WbsNode = {
      forestId: options.data.forestId,
      id: options.data.id,
      nodeName: options.value,
      treeId: options.data.treeId,
    };
    const nodeNameTrimed = nodeToBeAdded.nodeName.replace(/\s{2,}/g, ' ').trim();
    const activeNodes = this.activeWbsNodes.filter((node) => 
      node.treeId === nodeToBeAdded.treeId);

    const availableNode = activeNodes.filter((node) => node.nodeName === nodeNameTrimed);

    if (availableNode.length !== 0) {
      return false;
    }

    return true;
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
