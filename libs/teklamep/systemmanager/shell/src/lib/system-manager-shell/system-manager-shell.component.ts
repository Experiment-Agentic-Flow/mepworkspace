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
  constructor() {}

  public firstlist = Lists.firstlist;
  public secondlist = Lists.secondlist;
  public thirdlist = Lists.thirdlist;

  ngOnInit() {}
}
