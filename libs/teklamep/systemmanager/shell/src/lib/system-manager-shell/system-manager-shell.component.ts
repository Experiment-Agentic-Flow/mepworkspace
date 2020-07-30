/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import * as Lists from './lists.json';

@Component({
  selector: 'hcworkspace-system-manager-shell',
  templateUrl: './system-manager-shell.component.html',
  styleUrls: ['./system-manager-shell.component.scss']
})
export class SystemManagerShellComponent implements OnInit {
  private isWarningVisible = false;
  private itemToDelete: string;

  constructor() {}

  public firstlist = Lists.firstlist;
  public secondlist = Lists.secondlist;
  public thirdlist = Lists.thirdlist;

  ngOnInit() {}

  /**
   * Method called when the delete warning window is closed
   * @param confirmation
   */
  deleteWarningConfirmation(confirmation: boolean) {
    this.isWarningVisible = false;
  }
}
