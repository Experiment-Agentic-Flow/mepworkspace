import { Component, EventEmitter, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { BranchSearchGridConfig } from './configuration/branch-search-grid-config';
import { BranchSearchGridColumnDefinition } from './configuration/branch-search-grid-column-definition';
import { defaultMEPGridOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { filter, Subject, takeUntil } from 'rxjs';
import { BranchSearchTranslocoLoadService } from '../services/branch-search-transloco-load.service';
import { StateService } from '../application-services/state.service';
import { ColumnChooserConfigModel, SectionModel } from '@hcworkspace/admin-assist-portal/shared/feature';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-branch-search-grid',
  templateUrl: './branch-search-grid.component.html',
  styleUrls: ['./branch-search-grid.component.scss'],
  providers: [BranchSearchGridConfig, BranchSearchGridColumnDefinition],
  standalone: false
})
export class BranchSearchGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  openColumnChooserEvent: EventEmitter<{ columnChooserConfig: ColumnChooserConfigModel }> = new EventEmitter();

  private unsubscribe$ = new Subject<void>();

  isLoading = false;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  totalPages: number = 0;
  totalItems: number = 0;

  constructor(
    private stateService: StateService,
    private gridConfig: BranchSearchGridConfig,
    private branchSearchTranslocoLoadService: BranchSearchTranslocoLoadService
  ) {}

  ngOnInit(): void {
    this.stateService.companySearchResults$.pipe(takeUntil(this.unsubscribe$), filter(result => !!result)).subscribe((result) => {
      this.totalItems = result.totalItems;
      this.totalPages = result.totalPages;
    });

    this.branchSearchTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
      this.setupDataSource();
    });
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();

    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.sorting.mode = 'single';
    this.gridOptions.pager.visible = true;
    this.gridOptions.editing.mode = 'cell';
  }

  setupDataSource() {
    //this.isLoading = true;

    this.stateService.companySearchResults$.pipe(takeUntil(this.unsubscribe$), filter(result => !!result)).subscribe((result) => {
      this.gridOptions.dataSource = result.items || [];
      this.isLoading = false;
    });
  }

  openColumnChooser() {
    let storeKey = this.gridOptions.stateStoring.storageKey;
    const stateStore = JSON.parse(localStorage.getItem(storeKey));

    if(stateStore) {
      const columns = this.mepGrid.gridOptions.columns.map((gridColumn: dxDataGridColumn) => {
        const stateColumn = stateStore.columns?.find((stateColumn: dxDataGridColumn) => stateColumn.name === gridColumn.name && !stateColumn.fixed);

          return {
            ...gridColumn, 
            visible: stateColumn?.visible,
            visibleIndex: stateColumn?.visibleIndex
          };
        }).filter((column) => !!column) as dxDataGridColumn[];

      const sections = [
        { id: '1', title: 'Branch Details' }
      ] as SectionModel[];

      const columnChooserConfig = {
        mepGrid: this.mepGrid,
        sections: sections,
        columns: columns,
      } as ColumnChooserConfigModel;

      this.openColumnChooserEvent.emit({ columnChooserConfig: columnChooserConfig });
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}