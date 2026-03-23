import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { SelectModelPropertiesGridConfig } from './configuration/select-model-properties-grid.config';
import { AddModelDialogService } from '../../../services/add-model-dialog.service';
import { isEqual, sortBy } from 'lodash';
import { ContentReadyEvent } from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-select-model-properties-grid',
  templateUrl: './select-model-properties-grid.component.html',
  styleUrls: ['./select-model-properties-grid.component.scss'],
  standalone: false
})
export class SelectModelPropertiesGridComponent implements OnInit, OnDestroy, OnChanges {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter();
  /** 
    isVisible is only used as notification for when the parent component makes this component visible.
    It is not used to show or hide any component or elements as part of this component.
  */
  @Input() isVisible = false;
  description: string;
  properties: PropertyInfo[];
  private unsubscribe$ = new Subject<void>();
  selectedProperties: PropertyInfo[] = [];
  readonly maxProperties = 40;
  gridOptions: MEPGridOptions;

  constructor(
    private translocoService: TranslocoService,
    private selectModelPropertiesGridConfig: SelectModelPropertiesGridConfig,
    private addModelDialogService: AddModelDialogService
  ) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.selectProperties.description`);
  }

  ngOnInit() {
    this.addModelDialogService.allModelProperties$.pipe(takeUntil(this.unsubscribe$)).subscribe((properties) => {
      this.properties = properties;
      this.configureGridOptions();
    });

    this.addModelDialogService.selectedModelProperties$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedProperties) => {
        this.selectedProperties = selectedProperties;
        const selectedPropertyIds = selectedProperties.map((property) => property.id);
        this.mepGrid?.dxGrid?.instance?.selectRows(selectedPropertyIds, false);
        this.mepGrid?.dxGrid?.instance?.refresh();
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes.isVisible && this.isVisible) {
      this.mepGrid?.dxGrid.instance.updateDimensions();
    }
  }

  private configureGridOptions() {
    this.gridOptions = this.selectModelPropertiesGridConfig.getGridOptions();
    this.gridOptions.currencySymbol = '',
    this.gridOptions.dataSource = this.properties;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.showColumnLines = false;
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.selection.showCheckBoxesMode = 'always';
    this.gridOptions.selection.allowSelectAll = false;
    this.gridOptions.selectedRowKeys = [];
    this.gridOptions.onSelectionChanged = (e) => this.onRowSelectionChanged(e);
    this.gridOptions.onContentReady = (e: ContentReadyEvent) => this.onContentReady(e)
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate(`${featureScopeName}.newModelList.selectProperties.search`),
    };
  }

  private onContentReady(_event: ContentReadyEvent): void {
    if (this.selectedProperties.length >= this.maxProperties) {
      this.disableSelectionOnUnSelectedRows();
    }
  }

  //Emits when a checkbox on a row is checked/unchecked
  onRowSelectionChanged({ selectedRowsData }) {
    const isEdited = !isEqual(sortBy(selectedRowsData), sortBy(this.selectedProperties));
    this.selectedProperties = selectedRowsData;
    if (this.selectedProperties.length >= this.maxProperties) {
      // this is required because the data grid takes some time to render the checked state on the row selectors
      // without having the logic inside setTimeout (async) the last row being selected will be disabled too
      setTimeout(() => this.disableSelectionOnUnSelectedRows(), 100);
    } else {
      this.enableSelectionOnDisabledRows();
    }
    if(isEdited) 
    this.addModelDialogService.setSelectedProperties(this.selectedProperties);
  }

  cancelAddPropertiesModal() {
    this.close.emit();
  }

  onContinueToMapQuantities() {
    this.continue.emit();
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
}
