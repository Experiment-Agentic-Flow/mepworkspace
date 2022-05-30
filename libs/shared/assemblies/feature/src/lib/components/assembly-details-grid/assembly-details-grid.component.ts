import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { createScrollOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyDetailsGridColumnDefinition } from './configuration/assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from './configuration/assembly-details-grid-config';

@Component({
  selector: 'mep-assembly-details-grid',
  templateUrl: './assembly-details-grid.component.html',
  styleUrls: ['./assembly-details-grid.component.scss'],
  providers: [AssemblyDetailsGridConfig, AssemblyDetailsGridColumnDefinition],
})
export class AssemblyDetailsGridComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  selectedAssemblyId: string;

  constructor(private gridConfig: AssemblyDetailsGridConfig, private service: AssembliesService, private route: ActivatedRoute) {
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params: ParamMap) => {
      this.selectedAssemblyId = params.get('assemblyId');
    });

    this.setupGridOptions();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });

    if (this.selectedAssemblyId) {
      this.gridOptions.dataSource = this.service.getAssemblyItems();
    }
  }
}
