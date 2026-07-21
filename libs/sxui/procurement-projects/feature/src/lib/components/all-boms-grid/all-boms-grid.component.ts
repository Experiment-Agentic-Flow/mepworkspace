import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AllBomsGridConfig } from './configuration/all-boms-grid-config';
import { AllBomsGridColumnDefinition } from './configuration/all-boms-grid-column-definition';
import {
  MEPGridComponent,
  MEPGridOptions,
  createScrollOptions,
  createSelectionOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { Subject, filter, take, takeUntil } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { BomsService } from '../../services/boms.services';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'all-boms-grid',
  templateUrl: './all-boms-grid.component.html',
  styleUrls: ['./all-boms-grid.component.scss'],
  providers: [AllBomsGridConfig, AllBomsGridColumnDefinition],
  standalone: false,
})
export class AllBomsGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  readonly unsubscribe$ = new Subject<void>();

  gridOptions: MEPGridOptions;
  selectedBomsCount: number;
  isBusy = false;

  constructor(
    private gridConfig: AllBomsGridConfig,
    private projectsFacade: SxuiProjectsFacade,
    private toastService: MepToastService,
    private bomsService: BomsService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.setupGridOptions();
    this.setupDataSource();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.filterRow.visible = true;
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    this.gridOptions.selection = createSelectionOptions({
      mode: 'multiple',
      showCheckBoxesMode: 'always',
      allowSelectAll: true,
    });

    //event handler
    this.gridOptions.onSelectionChanged = this.onSelectionChanged;
    this.gridOptions.onEditorPreparing = this.onEditorPreparing;
  }

  setupDataSource(): void {
    this.isBusy = true;
    this.bomsService.loadAllBoms();

    this.projectsFacade.isLoadBomsFailure$.pipe(take(1)).subscribe((_) => {
      this.isBusy = false;
      this.toastService.error(this.translocoService.translateObject('procurementProjects.loadBomsFailure'));
      this.gridOptions.noDataText = this.translocoService.translateObject(
        'procurementProjects.projectDetails.bomListGrid.noData'
      );
    });

    this.projectsFacade.boms$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((response) => response !== undefined)
      )
      .subscribe((response) => {
        if (response.items.length === 0) {
          this.isBusy = false;
          this.gridOptions.noDataText = this.translocoService.translateObject(
            'procurementProjects.projectDetails.bomListGrid.noData'
          );
        } else {
          if (response.pageNumber === response.totalPages) {
            this.isBusy = false;
            this.projectsFacade.selectedBom$.pipe(take(1)).subscribe((selectedBom) => {
              this.gridOptions.dataSource = response.items.filter((bom) => bom.id !== selectedBom.id);
            });
          }
        }
      });
  }

  onSelectionChanged = (event) => {
    this.projectsFacade.selectedBoms(event?.selectedRowsData || []);
  };

  onEditorPreparing = (event) => {
    const searchFieldIds: string[] = ['bomNameSearchField', 'projectSearchField', 'lastUpdateSearchField'];

    if (event.parentType === 'filterRow' && (event.editorName === 'dxTextBox' || event.editorName === 'dxDateBox')) {
      event.editorOptions = {
        ...event.editorOptions,
        inputAttr: {
          id: searchFieldIds[event.index],
        },
      };
    }
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
