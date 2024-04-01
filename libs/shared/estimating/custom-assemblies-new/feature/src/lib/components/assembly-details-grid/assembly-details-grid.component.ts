import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { BehaviorSubject, Subject, combineLatest } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import $ from 'jquery';

import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { MEPGridComponent, MEPGridOptions, SharedUserInterfaceMepGridModule, createScrollOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AssemblyItemView, MeasureType } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

import { AssemblyItemsUpdateMonitor, UPDATE_STATUS } from '../../services/assembly-items-update-monitor';
import { AssemblyDetailsGridColumnDefinition } from './configuration/assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from './configuration/assembly-details-grid-config';
import { featureScopeName } from '../../transloco.scope';


@Component({
  selector: 'mep-assembly-details-grid',
  templateUrl: './assembly-details-grid.component.html',
  styleUrls: ['./assembly-details-grid.component.scss'],
  providers: [AssemblyDetailsGridConfig, AssemblyDetailsGridColumnDefinition],
  standalone: true,
  imports: [
    SharedUserInterfaceMepGridModule,
  ]
})
export class AssemblyDetailsGridComponent implements OnInit, OnDestroy {
  @Output() validateAssembly = new EventEmitter<boolean>();
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  selectedAssemblyId: string;
  unsubscribe$ = new Subject<void>();
  private selectedRow = new BehaviorSubject<AssemblyItemView>(undefined);
  private assemblyItemViews: AssemblyItemView[] = [];
  private currentSelection: AssemblyItemView[];

  constructor(
    private gridConfig: AssemblyDetailsGridConfig,
    private translocoService: TranslocoService,
    private assembliesFacade: AssembliesFacade,
  ) {}

  ngOnInit(): void {
    this.setupGridOptions();

    combineLatest([this.assembliesFacade.assemblyItems$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([assemblyItems]) => {
        this.mepGrid?.dxGrid?.instance?.selectRows(this.currentSelection, true);

        //TODO - Replace assemblyItemView with assemblyItemUI
        this.assemblyItemViews = assemblyItems.map((item) => {
          return {
            id: item.id,
            topazId: item.sourceId,
            itemDescription: item.itemDescription,
            size: item.size,
            base: item.calculationBase,
            quantity: { value: item.quantity, oldValue: item.quantity },
            price: item.price,
            labor: item.labor,
            measureType: item.calculationBase === 'Count' ? MeasureType.Count : MeasureType.Length,
            hasMateria3DImage: item.hasMateria3DImage,
          };
        });
        this.gridOptions.dataSource = this.assemblyItemViews;

        if (!this.selectedRow.value) {
          //emit an undefined to force reevaluate the tooltip for disabled delete button
          this.selectedRow.next(undefined);
        }
      });

    window.onresize = () => {
      this.addNoDataText({
        component: this.mepGrid.dxGrid.instance,
      });
    };
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.onRowValidating = this.onRowValidating;
    this.gridOptions.onKeyDown = (event) => this.onKeyDown(event);

    this.gridOptions.width = '100%';
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
    };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.selectedRow.asObservable().pipe(map((row) => !row)),
        itemClicked: () => {
          this.deleteSelectedAssemblyItem(this.selectedRow.value.id);
        },
      },
    ];
    this.gridOptions.onRowUpdated = this.onRowUpdated;
  }

  private deleteSelectedAssemblyItem(id: string) {
    this.assembliesFacade.deleteAssemblyItem(id);
  }

  private addNoDataText(event: any) {
    if (this.assemblyItemViews.length != 0) {
      return;
    }

    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');

    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';
      const noData = `${featureScopeName}.noDataText`;

      replaceNoDataSpan.append(`${this.translocoService.translate(noData)}`);

      setTimeout(() => {
        noDataSpan.html(replaceNoDataSpan);
      }, 100);
    }
  }

  onRowValidating = (e) => {
    this.validateAssembly.emit(e.isValid);
  };

  onSelectionChanged(e) {
    this.currentSelection = e.selectedRowsData;
    this.selectedRow.next(e.selectedRowsData ? e.selectedRowsData[0] : undefined);
  }

  onRowUpdated = (event) => {
    event.data.quantity.oldValue = event.data.quantity.value;
    const updateAssemblyItem = event.data as AssemblyItemView;
    this.assembliesFacade.updateAssemblyItem(
      updateAssemblyItem.id,
      updateAssemblyItem.quantity.value
    );
  };

  onKeyDown(e) {
    if (e.event.key === 'Escape') {
      this.validateAssembly.emit(true);
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
