import { AfterViewInit, Component, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { AssembliesFacade, AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { Assembly, AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { ConfirmationDialog } from '@hcworkspace/shared/legacy/ui';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { createScrollOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  createToolbarItem,
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, combineLatest, of, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { AssemblyBuilderService } from '../../services/assembly-builder.service';

import { AssembliesGridConfig } from './configuration/assemblies-grid-config';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-assemblies-grid',
  templateUrl: './assemblies-grid.component.html',
  styleUrls: ['./assemblies-grid.component.scss'],
})
export class AssembliesGridComponent implements OnDestroy, OnInit, AfterViewInit {
  private readonly unsubscribe$ = new Subject<void>();
  hasNoFolders: boolean;

  hasAssemblies = false;
  isSpinnerVisible = false;

  gridOptions: MEPGridOptions;
  selectedFolderValue: AssemblyFolder;
  selectedRow = new BehaviorSubject<Assembly>(undefined);
  toolbarItems = [];
  private selectedAssemblyId: string;
  mepGrid: MEPGridComponent; //TODo: can be private

  @ViewChildren(MEPGridComponent) mepGrids: QueryList<MEPGridComponent>;
  constructor(
    private gridConfig: AssembliesGridConfig,
    private assembliesService: AssembliesService,
    private router: Router,
    private translocoService: TranslocoService,
    private confirmationDialog: ConfirmationDialog,
    private toastService: ToastService,
    private assembliesFacade: AssembliesFacade,
    private assemblyBuilderService: AssemblyBuilderService
  ) {
    this.setToolbarItems();
  }

  ngAfterViewInit(): void {
    //https://thewebdev.info/2022/04/13/how-to-fix-viewchild-annotation-returns-undefined-with-angular/
    this.mepGrids.changes.pipe(take(1)).subscribe((comps: QueryList<MEPGridComponent>) => {
      this.mepGrid = comps.first;
      if (this.mepGrid.dxGrid) {
        this.mepGrid.dxGrid.selectedRowKeys = [this.selectedAssemblyId];
      } else {
        console.log('not dxGrid');
      }
    });
  }

  ngOnInit(): void {
    this.setupGridOptions();
    this.assembliesFacade.folders$.pipe(takeUntil(this.unsubscribe$)).subscribe((folders) => {
      this.hasNoFolders = folders.length == 0;
    });

    this.assembliesFacade.selectedFolder$.pipe(takeUntil(this.unsubscribe$)).subscribe((folder) => {
      if (folder) {
        this.selectedFolderValue = folder;
        this.isSpinnerVisible = true;
        this.setupDataSource(this.selectedFolderValue.id);
      } else {
        this.selectedFolderValue = null;
        this.clearDataSource();
      }
    });

    combineLatest([this.assemblyBuilderService.restoreAssembliesSelection$, this.assembliesFacade.selectedAssembly$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([close, selectedAssembly]) => {
        if (close) {
          this.selectedAssemblyId = selectedAssembly.id;
          this.assemblyBuilderService.needToRestoreAssembliesSelection(false);
        }
      });
  }

  deleteSelectedAssembly(assemblyToDelete: Assembly) {
    const deleteDialog = this.confirmationDialog.deleteConfirmation(
      this.translocoService.translate('assemblies.assembliesGrid.permanentlyDeleteAssembly')
    );

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.deleteSelectedAssemblyAction(assemblyToDelete);
      }
    });
  }

  deleteSelectedAssemblyAction(assemblyToDelete: Assembly) {
    this.isSpinnerVisible = true;
    this.assembliesService.deleteAssembly(assemblyToDelete.id).subscribe(
      () => {
        const selectedRowKey = this.mepGrid.dxGrid.instance.getSelectedRowKeys()[0];
        this.deleteRowFromGridDataSource(selectedRowKey);
        this.toastService.success(this.translocoService.translate('assemblies.assembliesGrid.successDelete'));
        this.isSpinnerVisible = false;
      },
      () => {
        this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureDelete'));
        this.isSpinnerVisible = false;
      }
    );
  }

  setupDataSource(folderId) {
    this.assembliesService
      .getAssembliesGridDataSource(folderId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((data) => {
        this.hasAssemblies = data?.length > 0;
        this.gridOptions.dataSource = data;
        this.gridOptions.keyExpr = 'id';
        this.isSpinnerVisible = false;
      });
  }

  clearDataSource() {
    this.isSpinnerVisible = false;
    this.hasAssemblies = false;
    if (this.gridOptions) {
      this.gridOptions.dataSource = null;
    }
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.columnAutoWidth = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      columnRenderingMode: 'virtual',
    });
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.selectedRow.asObservable().pipe(map((row) => !row)),
        tooltipText$: this.selectedRow
          .asObservable()
          .pipe(
            map((row) =>
              row
                ? this.translocoService.translate('assemblies.assembliesGrid.deleteButtonTooltip')
                : this.translocoService.translate('assemblies.assembliesGrid.deleteButtonDisabledTooltip')
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedAssembly(this.selectedRow.value);
        },
      },
      this.createAssemblyButton(),
    ];
    this.gridOptions.onRowDblClick = this.onRowDblClick;
  }

  setToolbarItems() {
    this.toolbarItems = [this.createAssemblyButton()] as MEPToolbarItem[];
  }

  onRowDblClick = (e) => {
    this.assembliesFacade.selectAssembly(e.data);
    this.router.navigate(['/assembly-builder', e.data.id]);
  };

  onSelectionChanged(e) {
    this.selectedRow.next(e.selectedRowsData ? e.selectedRowsData[0] : undefined);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  deleteRowFromGridDataSource(key: any) {
    this.hasAssemblies = this.mepGrid.dxGrid.instance.getDataSource().items().length > 1;

    const rowIndex = this.mepGrid.dxGrid.instance.getRowIndexByKey(key);
    this.mepGrid.dxGrid.instance.deleteRow(rowIndex);
  }

  createAssembly() {
    this.assembliesFacade.createAssembly();
  }

  createAssemblyButton() {
    return createToolbarItem({
      ...defaultCreateToolbarItem,
      disableItem$: of(false),
      id: 'createAssembly',
      text: this.translocoService.translate('assemblies.assembliesGrid.createAssemblyButton'),
      itemClicked: (action: MEPToolbarItem) => {
        this.createAssembly();
      },
    });
  }
}
