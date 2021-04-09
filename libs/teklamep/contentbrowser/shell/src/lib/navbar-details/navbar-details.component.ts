/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-navbar-details',
  templateUrl: './navbar-details.component.html',
  styleUrls: ['./navbar-details.component.scss'],
})
export class NavbarDetailsComponent implements OnInit {
  @Input() label: string;

  constructor() {}

  ngOnInit(): void {}
}
