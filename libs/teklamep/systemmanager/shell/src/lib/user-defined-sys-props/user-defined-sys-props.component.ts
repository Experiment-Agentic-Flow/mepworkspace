/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'hcworkspace-user-defined-sys-props',
  templateUrl: './user-defined-sys-props.component.html',
  styleUrls: ['./user-defined-sys-props.component.scss']
})
export class UserDefinedSysPropsComponent implements OnInit {
  systemName = 'Default System Name';
  systemCode = 'Default System Code';

  constructor() {}

  ngOnInit() {}
}
