/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, Input, OnInit } from '@angular/core';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN,
} from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';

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
  public showCloseButton = true;
  public warningMessage = 'This is a warning message';
  public shouldShowAlert = true;
  public alertType = AlertType.Warning;
  constructor(@Inject(TOOLBELT_FACADE_TOKEN) private facade: IToolbeltFacade) {}

 public ngOnInit(): void {
    this.facade.showWindow();
  }

 public onAddRowClick() : void {
    // Add row logic
  }
}
