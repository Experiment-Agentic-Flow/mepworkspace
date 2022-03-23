import { Subject } from 'rxjs';
import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AssembliesService } from '@hcworkspace/ctui/assemblies/data-access';
import {  Assembly, AssemblyFolder } from '@hcworkspace/ctui/assemblies/model';

import { createScrollOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssembliesRequest } from 'libs/ctui/assemblies/model/src/lib/models/assemblies-request';
import { takeUntil, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AssembliesGridColumnDefinition } from './configuration/assemblies-grid-column-definition';
import { AssembliesGridConfig } from './configuration/assemblies-grid-config';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
  providers: [AssembliesGridConfig, AssembliesGridColumnDefinition],
})
export class AssembliesComponent implements OnInit, OnDestroy{
  private unsubscribe = new Subject();
  gridOptions: MEPGridOptions;
  selectedFolderValue: AssemblyFolder;
  private requestOptions: AssembliesRequest = {
    folderId: undefined,
    authorizationToken: undefined,
  };

  @Input() set selectedFolder(value: AssemblyFolder) {
    this.selectedFolderValue = value;
  }

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  constructor(private gridConfig: AssembliesGridConfig, private assembliesService :AssembliesService, private stateService: StateService,) {
    this.setupGridOptions();

  }

  ngOnInit() {

    this.stateService.sessionToken$.pipe( takeUntil(this.unsubscribe)).subscribe((x) => {
      this.requestOptions.folderId =  '367c8f7c-c32e-4d75-9384-ba24652f56c8';//this.selectedFolderValue?.Id;
      this.requestOptions.authorizationToken = x.accessToken;
      this.gridOptions.dataSource = this.assembliesService.getAssembliesDataSource(this.requestOptions);
    });
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      columnRenderingMode: 'virtual',
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
