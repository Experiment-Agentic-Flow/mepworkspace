/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { ProjectDataList } from '../../../models/project-data-info';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '@hcworkspace/sysque/toolbelt/data-access';
import { ToolbeltFacade } from '../../../+state/toolbelt/toolbelt-facade';
import { AlertType } from 'libs/sysque/shared/ui/src/lib/enums/alert-types';

@Component({
  selector: 'sysque-project-data',
  templateUrl: './project-data-component.html',
  styleUrls: ['./project-data-component.scss'],
})
export class ProjectDataComponent implements OnInit {
  @Input() data: any;
  @Input() visible: boolean = false;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  showCloseButton = true;
  projectDataList: ProjectDataList[] = [];
  warningMessage = 'Warning: This is a warning message';
  showOrNotShow = true;
  alertType = AlertType.Warning;
  constructor(@Inject(TOOLBELT_FACADE_TOKEN) private facade: IToolbeltFacade) {}
  ngOnInit(): void {
    this.projectDataList = [
      {
        value: 'project1',
        params: ['project1', 'project2', 'project3'],
        isPushed: true,
      },
      {
        value: 'project2',
        params: ['project11', 'project22', 'project33'],
        isPushed: false,
      },
      {
        value: 'project3',
        params: ['project12', 'project23', 'project34'],
        isPushed: false,
      },
      {
        value: 'project1',
        params: ['project1', 'project2', 'project3'],
        isPushed: true,
      },
      {
        value: 'project2',
        params: ['project11', 'project22', 'project33'],
        isPushed: false,
      },
      {
        value: 'project3',
        params: ['project12', 'project23', 'project34'],
        isPushed: false,
      },
    ];
    this.facade.showWindow();
  }

  onAddRowClick() {
    this.projectDataList.push({
      value: '',
      params: ['project1', 'project2', 'project3'],
      isPushed: true,
    });
  }
}
