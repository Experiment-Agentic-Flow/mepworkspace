import { takeUntil } from 'rxjs/operators';
import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { AssembliesFacade, AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { createScrollOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import * as $ from 'jquery';
import { Subject } from 'rxjs';
import { filter } from 'rxjs/operators';

import { AssemblyDetailsGridColumnDefinition } from './configuration/assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from './configuration/assembly-details-grid-config';

@Component({
  selector: 'mep-assembly-details-grid',
  templateUrl: './assembly-details-grid.component.html',
  styleUrls: ['./assembly-details-grid.component.scss'],
  providers: [AssemblyDetailsGridConfig, AssemblyDetailsGridColumnDefinition],
})
export class AssemblyDetailsGridComponent implements OnInit, OnDestroy {
  @Output() validateAssembly = new EventEmitter<boolean>();
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  selectedAssemblyId: string;
  unsubscribe$ = new Subject();

  constructor(
    private gridConfig: AssemblyDetailsGridConfig,
    private service: AssembliesService,
    private route: ActivatedRoute,
    private translocoService: TranslocoService,
    private assembliesFacade :AssembliesFacade
  ) {


  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params: ParamMap) => {
      this.selectedAssemblyId = params.get('assemblyId');
      if(this.selectedAssemblyId){
        this.assembliesFacade.getAssembly('demo');
        this.assembliesFacade.loadAssemblyItems();
      }
    });

    this.setupGridOptions();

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
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.onRowValidating = this.onRowValidating;
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
    };

    this.assembliesFacade.assemblyItems$.pipe(
      filter((assemblyItems) => assemblyItems.length !== 0),
      takeUntil(this.unsubscribe$))
      .subscribe((assemblyItems) => {
        this.gridOptions.dataSource = assemblyItems;
      })

    //this.gridOptions.dataSource = this.selectedAssemblyId ? this.service.getAssemblyItems() : [];
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');

    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';
      replaceNoDataSpan.append(`${this.translocoService.translate('noDataText')}`);

      setTimeout(() => {
        noDataSpan.html(replaceNoDataSpan);
      }, 100);
    }
  }

  onRowValidating = (e) => {
    this.validateAssembly.emit(e.isValid);
  };

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
