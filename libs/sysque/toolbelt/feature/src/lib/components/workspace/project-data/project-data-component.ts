/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, Input, OnInit } from '@angular/core';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '@hcworkspace/sysque/toolbelt/data-access';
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
  warningMessage = 'This is a warning message';
  showOrNotShow = true;
  alertType = AlertType.Warning;
  constructor(@Inject(TOOLBELT_FACADE_TOKEN) private facade: IToolbeltFacade) {}

  ngOnInit(): void {
    this.facade.showWindow();
  }

  onAddRowClick() {
    // Add row logic
  }
}
