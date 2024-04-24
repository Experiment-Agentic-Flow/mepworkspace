/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';
import { ITextButton } from 'libs/sysque/shared/ui/src/lib/components/sysque-text-button/sysque-text-button-types';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
@Component({
  selector: 'sysque-assign-project-parameter-values',
  templateUrl: './assign-project-parameter-values.component.html',
  styleUrls: ['./assign-project-parameter-values.component.scss'],
})
export class AssignProjectParameterValuesComponent {
  public alertType = AlertType.Warning;
  public warningMessage = `test message for add project Parameter dialog`;

  public projectParameterValues: AssignProjectParameterValuesVm[];

  constructor() {
    // generate 6 mock values
    this.projectParameterValues = new Array<AssignProjectParameterValuesVm>(6).fill({ size: 'A', value: 'Text' });
  }

  public onParameterNameValueChange(newValue: string, item: AssignProjectParameterValuesVm): void {
    // to do
    item.value = newValue;
  }

  public get importButtonValues(): ITextButton<void> {
    return {
      name: 'Import from Excel',
      width: '100%',
      isBordered: false,
      click: () => {
        console.log('Button clicked');
      },
    };
  }

  public get exportButtonValues(): ITextButton<void> {
    return {
      name: 'Export',
      width: '100%',
      isBordered: false,
      click: () => {
        console.log('Button clicked');
      },
    };
  }
}

// please move this to a separate file
// when we have a model for project parameter values
export class AssignProjectParameterValuesVm {
  size: string;
  value: string;
}
