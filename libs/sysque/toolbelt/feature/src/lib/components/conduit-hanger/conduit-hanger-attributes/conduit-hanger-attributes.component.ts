/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component } from '@angular/core';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';

@Component({
  selector: 'sysque-conduit-hanger-attributes',
  templateUrl: './conduit-hanger-attributes.component.html',
  styleUrls: ['./conduit-hanger-attributes.component.scss'],
  standalone: false,
})
export class ConduitHangerAttributesComponent {
  public projectDataEnabled = true;
  public disciplineList = ['Default', 'Discipline-1'];
  public alertType = AlertType.Warning;
  public warningMessage = `test message for add project Parameter dialog`;
  public manufacturer = 'A Random Company';

  public switchClick(): void {
    this.projectDataEnabled = !this.projectDataEnabled;
  }
}
