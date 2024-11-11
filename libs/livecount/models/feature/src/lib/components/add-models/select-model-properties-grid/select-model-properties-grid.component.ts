import { Component, EventEmitter, OnDestroy, Output, ViewChild } from '@angular/core';
import { StateService } from '../../../application-services/state.service';
import { takeUntil, filter, Subject } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { SelectModelPropertiesGridConfig } from './configuration/select-model-properties-grid.config';

@Component({
  selector: 'mep-select-model-properties-grid',
  templateUrl: './select-model-properties-grid.component.html',
  styleUrls: ['./select-model-properties-grid.component.scss'],
})
export class SelectModelPropertiesGridComponent implements OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;  
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter<PropertyInfo[]>();

  description: string;

  properties: PropertyInfo[];
  private unsubscribe$ = new Subject<void>();
  selectedProperties: PropertyInfo[] = [];
  readonly maxProperties = 40;
  gridOptions: MEPGridOptions;

  constructor(
    private stateService: StateService, 
    private translocoService: TranslocoService,
    private selectModelPropertiesGridConfig: SelectModelPropertiesGridConfig,
    ) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.selectProperties.description`);
  }

  ngOnInit() {
    this.stateService.model3DProperties$
      .pipe(
        filter((data) => data !== undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((properties) => {
        this.properties = [...properties].sort((a, b) => a.id.localeCompare(b.id));
        this.configureGridOptions();
      });
    }
  
  private configureGridOptions() {
    this.gridOptions = this.selectModelPropertiesGridConfig.getGridOptions();
    this.gridOptions.currencySymbol = '',    
    this.gridOptions.dataSource = this.properties;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.mode = 'standard';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'none';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.showColumnLines = false;
    this.gridOptions.selection.mode = 'multiple';   
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.selection.showCheckBoxesMode = 'always';
    this.gridOptions.selection.allowSelectAll = false;
    this.gridOptions.selectedRowKeys = [];
    this.gridOptions.onSelectionChanged = (e) => this.onRowSelectionChanged(e);
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.toolbarOptions.items = []
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate(`${featureScopeName}.newModelList.selectProperties.search`)
    };
  }

  //Emits when a checkbox on a row is checked/unchecked
  onRowSelectionChanged({ selectedRowsData }) {
    const shouldEnableCheckboxes =
      this.selectedProperties.length === this.maxProperties && selectedRowsData.length < this.maxProperties;
    this.selectedProperties = selectedRowsData;

    if(this.selectedProperties.length >= this.maxProperties) {
      // this is required because the data grid takes some time to render the checked state on the row selectors
      // without having the logic inside setTimeout (async) the last row being selected will be disabled too
      setTimeout(() => this.disableSelectionOnUnSelectedRows(), 100);
    }

    if (shouldEnableCheckboxes) {
      this.enableSelectionOnDisabledRows();
    }
  }

  cancelAddPropertiesModal() {
    this.close.emit();
  }

  onContinueToMapQuantities() {
    this.continue.emit(this.selectedProperties);
  }

  public reset(): void {
    this.selectedProperties = [];
    this.uncheckAllCheckboxes();
    this.mepGrid?.dxGrid?.instance?.deselectAll();
  }

  public ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private disableSelectionOnUnSelectedRows(): void {
    const cssSelectorForCheckboxesToDisable = '#select-properties-grid dx-check-box:not(.dx-checkbox-checked)';
    const elements = this.mepGrid?.dxGridElementRef?.nativeElement?.querySelectorAll(cssSelectorForCheckboxesToDisable);
    elements?.forEach((x) => x.classList?.add('dx-state-disabled'));
    
  }

  private enableSelectionOnDisabledRows(): void {
    const cssSelectorForCheckBoxesToEnable = '#select-properties-grid dx-check-box.dx-state-disabled';
    const elements = this.mepGrid.dxGridElementRef.nativeElement?.querySelectorAll(cssSelectorForCheckBoxesToEnable);
    elements.forEach((x) => x?.classList?.remove('dx-state-disabled'));
  }

  private uncheckAllCheckboxes(): void {
    const cssSelectorForSelectedCheckboxes = '#select-properties-grid dx-check-box.dx-checkbox-checked';
    const elements = this.mepGrid.dxGridElementRef.nativeElement?.querySelectorAll(cssSelectorForSelectedCheckboxes);
    elements.forEach((x) => x?.classList?.remove('dx-checkbox-checked'));
  }
}
